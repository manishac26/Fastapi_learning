from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlmodel import SQLModel, Field, Session, create_engine, select
from typing import List, Optional
import os
import logging

app = FastAPI(title="Book Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

database_url = "sqlite:///books.db"
engine = create_engine(database_url, echo=False, connect_args={"check_same_thread": False})


class Book(SQLModel, table=True):
    id: int = Field(primary_key=True)
    title: str
    author: str
    year: Optional[int] = None


def get_session():
    with Session(engine) as session:
        yield session


@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)

@app.post("/books/", response_model=Book)
def add_book(book: Book, session: Session = Depends(get_session)):
    existing = session.get(Book, book.id)
    if existing:
        raise HTTPException(status_code=400, detail="Book ID already exists")
    session.add(book)
    session.commit()
    session.refresh(book)
    return book


@app.get("/books/", response_model=List[Book])
def get_all_books(session: Session = Depends(get_session)):
    statement = select(Book)
    results = session.exec(statement).all()
    return results


@app.get("/books/paged/", response_model=List[Book])
def get_books_paged(limit: int = 10, offset: int = 0, session: Session = Depends(get_session)):
    """Return books with pagination support."""
    statement = select(Book).limit(limit).offset(offset)
    results = session.exec(statement).all()
    return results


@app.get("/books/{book_id}", response_model=Book)
def get_book(book_id: int, session: Session = Depends(get_session)):
    book = session.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@app.get("/books/search/", response_model=List[Book])
def search_books(q: str, session: Session = Depends(get_session)):
    """Search books by title or author using a simple contains match."""
    statement = select(Book).where((Book.title.contains(q)) | (Book.author.contains(q)))
    results = session.exec(statement).all()
    return results


@app.get("/books/count/", response_model=dict)
def books_count(session: Session = Depends(get_session)):
    statement = select(Book)
    total = len(session.exec(statement).all())
    return {"count": total}


@app.put("/books/{book_id}", response_model=Book)
def update_book(book_id: int, updated_book: Book, session: Session = Depends(get_session)):
    book = session.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    book.title = updated_book.title
    book.author = updated_book.author
    book.year = updated_book.year
    session.add(book)
    session.commit()
    session.refresh(book)
    return book


@app.patch("/books/{book_id}", response_model=Book)
def patch_book(book_id: int, book_fields: dict, session: Session = Depends(get_session)):
    """Partially update a book. Accepts a JSON object with any subset of Book fields."""
    book = session.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    # Only update known fields
    for k, v in book_fields.items():
        if hasattr(book, k):
            setattr(book, k, v)
    session.add(book)
    session.commit()
    session.refresh(book)
    return book


@app.post("/seed/", response_model=dict)
def seed_sample(session: Session = Depends(get_session)):
    """Insert a few sample books for development/demo purposes."""
    samples = [
        Book(id=1, title="The Hobbit", author="J.R.R. Tolkien", year=1937),
        Book(id=2, title="1984", author="George Orwell", year=1949),
        Book(id=3, title="To Kill a Mockingbird", author="Harper Lee", year=1960),
    ]
    added = 0
    for s in samples:
        if not session.get(Book, s.id):
            session.add(s)
            added += 1
    session.commit()
    return {"added": added}


@app.delete("/books/{book_id}", response_model=dict)
def delete_book(book_id: int, session: Session = Depends(get_session)):
    book = session.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    session.delete(book)
    session.commit()
    return {"detail": "Book deleted successfully"}
