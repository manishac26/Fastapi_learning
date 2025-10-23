# Book Management (FastAPI)

Simple FastAPI application with a small frontend served from `/static`.

Quick start
1. Create a virtual environment (recommended):

   python -m venv .venv
   .\.venv\Scripts\Activate.ps1

2. Install dependencies:

   python -m pip install -r requirements.txt

3. Run the app:

   uvicorn main:app --reload

4. Open the frontend:

   http://localhost:8000/static/index.html

API endpoints
- `POST /books/` — add a book (JSON body)
- `GET /books/` — list all books
- `GET /books/paged/?limit=10&offset=0` — paged listing
- `GET /books/search/?q=term` — search by title or author
- `GET /books/count/` — get total count
- `PUT /books/{id}` — replace a book
- `PATCH /books/{id}` — partial update (JSON)
- `DELETE /books/{id}` — delete
- `POST /seed/` — add demo books (dev only)




