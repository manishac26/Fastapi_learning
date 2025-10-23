const API_URL = 'http://localhost:8000';

let currentPage = 0;
const PAGE_SIZE = 5;
let currentQuery = '';

// Function to fetch books (paginated by default)
async function fetchBooks({ limit = PAGE_SIZE, offset = 0, q = '' } = {}) {
    try {
        let url = `${API_URL}/books/paged/?limit=${limit}&offset=${offset}`;
        if (q) url = `${API_URL}/books/search/?q=${encodeURIComponent(q)}`;
        const response = await fetch(url);
        const books = await response.json();
        displayBooks(books);
        document.getElementById('pageInfo').innerText = `Page ${Math.floor(offset / limit) + 1}`;
    } catch (error) {
        console.error('Error fetching books:', error);
        alert('Error fetching books');
    }
}

// Function to display books with edit support
function displayBooks(books) {
    const booksListDiv = document.getElementById('booksList');
    booksListDiv.innerHTML = '';

    books.forEach(book => {
        const bookDiv = document.createElement('div');
        bookDiv.className = 'book-item';

        const content = document.createElement('div');
        content.innerHTML = `
            <strong>ID:</strong> ${book.id}<br>
        `;

        const titleInput = document.createElement('input');
        titleInput.value = book.title;
        const authorInput = document.createElement('input');
        authorInput.value = book.author;
        const yearInput = document.createElement('input');
        yearInput.type = 'number';
        yearInput.value = book.year || '';

        const saveBtn = document.createElement('button');
        saveBtn.innerText = 'Save';
        saveBtn.onclick = () => updateBook(book.id, titleInput.value, authorInput.value, yearInput.value);

        const deleteBtn = document.createElement('button');
        deleteBtn.innerText = 'Delete';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteBook(book.id);

        const fields = document.createElement('div');
        fields.appendChild(document.createTextNode('Title: '));
        fields.appendChild(titleInput);
        fields.appendChild(document.createElement('br'));
        fields.appendChild(document.createTextNode('Author: '));
        fields.appendChild(authorInput);
        fields.appendChild(document.createElement('br'));
        fields.appendChild(document.createTextNode('Year: '));
        fields.appendChild(yearInput);

        bookDiv.appendChild(content);
        bookDiv.appendChild(fields);
        bookDiv.appendChild(saveBtn);
        bookDiv.appendChild(deleteBtn);

        booksListDiv.appendChild(bookDiv);
    });
}

// Function to add a new book
async function addBook(event) {
    event.preventDefault();

    const bookData = {
        id: parseInt(document.getElementById('id').value),
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        year: parseInt(document.getElementById('year').value) || null
    };

    try {
        const response = await fetch(`${API_URL}/books/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Error adding book');
        }

        event.target.reset();
        // Refresh book list
        fetchBooks({ limit: PAGE_SIZE, offset: currentPage * PAGE_SIZE, q: currentQuery });
        alert('Book added successfully!');
    } catch (error) {
        console.error('Error adding book:', error);
        alert(error.message);
    }
}

// Function to delete a book
async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/books/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Error deleting book');
        }

        fetchBooks({ limit: PAGE_SIZE, offset: currentPage * PAGE_SIZE, q: currentQuery });
        alert('Book deleted successfully!');
    } catch (error) {
        console.error('Error deleting book:', error);
        alert(error.message);
    }
}

// Function to update book (PUT)
async function updateBook(id, title, author, year) {
    const payload = { id: id, title: title, author: author, year: year ? parseInt(year) : null };
    try {
        const response = await fetch(`${API_URL}/books/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Error updating book');
        }
        fetchBooks({ limit: PAGE_SIZE, offset: currentPage * PAGE_SIZE, q: currentQuery });
        alert('Book updated');
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
}

// Search and pagination handlers
document.getElementById('searchBtn').addEventListener('click', () => {
    const q = document.getElementById('searchInput').value.trim();
    currentQuery = q;
    currentPage = 0;
    if (q) fetchBooks({ q }); else fetchBooks({ limit: PAGE_SIZE, offset: 0 });
});
document.getElementById('clearSearchBtn').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    currentQuery = '';
    currentPage = 0;
    fetchBooks({ limit: PAGE_SIZE, offset: 0 });
});

document.getElementById('prevPage').addEventListener('click', () => {
    if (currentPage === 0) return;
    currentPage -= 1;
    fetchBooks({ limit: PAGE_SIZE, offset: currentPage * PAGE_SIZE, q: currentQuery });
});
document.getElementById('nextPage').addEventListener('click', () => {
    currentPage += 1;
    fetchBooks({ limit: PAGE_SIZE, offset: currentPage * PAGE_SIZE, q: currentQuery });
});

document.getElementById('seedBtn').addEventListener('click', async () => {
    try {
        const resp = await fetch(`${API_URL}/seed/`, { method: 'POST' });
        const result = await resp.json();
        alert(`Added ${result.added} sample books`);
        fetchBooks({ limit: PAGE_SIZE, offset: 0 });
    } catch (err) {
        console.error(err);
        alert('Error seeding data');
    }
});

// Event listeners
document.getElementById('addBookForm').addEventListener('submit', addBook);

// Initial load
fetchBooks({ limit: PAGE_SIZE, offset: 0 });