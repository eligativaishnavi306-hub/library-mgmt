
let books = [];

class Book {
    constructor(title, author) {
        this.title = title;
        this.author = author;
        this.id = Date.now().toString(); 
        this.type = "physical";
        
        this.available = true;
        this.borrower = null;
    }

    
    borrow(borrowerName) {
        this.available = false;
        this.borrower = borrowerName;
    }


    markReturned() {
        this.available = true;
        this.borrower = null;
    }

    
    getHTML() {
        const card = document.createElement('div');
        card.classList.add('book-card');
        card.dataset.id = this.id;

        const statusText = this.available ? "Available" : `Borrowed by ${this.borrower}`;
        const buttonText = this.available ? "Borrow" : "Return";
        const buttonClass = this.available ? "btn-borrow" : "btn-remove"; 

        card.innerHTML = `
            <h3 class="book-title">${this.title}</h3>
            <div class="book-meta">Author: ${this.author}</div>
            <div class="book-meta">Status: ${statusText}</div>
            <div class="book-actions">
                <button class="btn ${buttonClass}" data-action="toggle-borrow">${buttonText}</button>
                <button class="btn btn-remove" data-action="remove">Remove</button>
            </div>
        `;
        return card;
    }
}

class Ebook extends Book {
    constructor(title, author, fileSize) {
        super(title, author);
        this.type = "ebook";
        this.fileSize = fileSize;
    }


    borrow() {
    }
    
    markReturned() { }

    getHTML() {
        const card = document.createElement('div');
        card.classList.add('book-card', 'ebook');
        card.dataset.id = this.id;

        card.innerHTML = `
            <h3 class="book-title">${this.title}</h3>
            <div class="book-meta">Author: ${this.author}</div>
            <div class="book-meta">Size: ${this.fileSize}MB</div>
            <div class="book-actions">
                <button class="btn btn-borrow">Download</button>
                <button class="btn btn-remove" data-action="remove">Remove</button>
            </div>
        `;
        return card;
    }
}

function displayBooks() {
    const bookList = document.querySelector('#bookList'); 
    bookList.innerHTML = '';

    if (books.length === 0) {
        bookList.innerHTML = '<p>No Books Found</p>';
        return;
    }

    books.forEach(book => {
        const bookElement = book.getHTML();
        
        
        const toggleBtn = bookElement.querySelector('[data-action="toggle-borrow"]');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                if (book.available) {
                    const borrower = prompt("Enter borrower name:");
                    if (borrower) {
                        book.borrow(borrower);
                        saveBooks();
                        displayBooks();
                    }
                } else {
                    book.markReturned();
                    saveBooks();
                    displayBooks();
                }
            });
        }

    
        const removeBtn = bookElement.querySelector('[data-action="remove"]');
        removeBtn.addEventListener('click', () => {
            if (confirm("Are you sure you want to remove this book?")) {
                books = books.filter(b => b.id !== book.id);
                saveBooks();
                displayBooks();
            }
        });

        bookList.appendChild(bookElement);
    });
}


function saveBooks() {
    localStorage.setItem('booksArray', JSON.stringify(books));
}

function loadBooks() {
    const storedBooks = localStorage.getItem('booksArray');
    if (storedBooks) {
        const bookObjects = JSON.parse(storedBooks);
        books = bookObjects.map(obj => {
            let newBook;
            if (obj.type === 'ebook') {
                newBook = new Ebook(obj.title, obj.author, obj.fileSize);
            } else {
                newBook = new Book(obj.title, obj.author);
            }
        
            newBook.id = obj.id;
            newBook.available = obj.available;
            newBook.borrower = obj.borrower;
            return newBook;
        });
        displayBooks();
    }
}


document.querySelector('#book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.querySelector('#title').value;
    const author = document.querySelector('#author').value;
    const type = document.querySelector('#type').value;
    const fileSize = document.querySelector('#fileSize')?.value;

    let newBook;
    if (type === 'ebook') {
        newBook = new Ebook(title, author, fileSize);
    } else {
        newBook = new Book(title, author);
    }

    books.push(newBook);
    saveBooks();
    displayBooks();
    
    e.target.reset(); 
});

loadBooks();