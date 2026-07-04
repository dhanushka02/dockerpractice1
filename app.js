const STORAGE_KEY = "library-manager-books";

const seedBooks = [
  {
    id: createId(),
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    isbn: "9780132350884",
    borrower: "",
  },
  {
    id: createId(),
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt, David Thomas",
    category: "Programming",
    isbn: "9780201616224",
    borrower: "Nimal Perera",
  },
  {
    id: createId(),
    title: "Deep Work",
    author: "Cal Newport",
    category: "Productivity",
    isbn: "9781455586691",
    borrower: "",
  },
];

let books = loadBooks();

const elements = {
  openAddBook: document.querySelector("#openAddBook"),
  bookDialog: document.querySelector("#bookDialog"),
  closeDialog: document.querySelector("#closeDialog"),
  cancelForm: document.querySelector("#cancelForm"),
  bookForm: document.querySelector("#bookForm"),
  dialogTitle: document.querySelector("#dialogTitle"),
  bookId: document.querySelector("#bookId"),
  title: document.querySelector("#title"),
  author: document.querySelector("#author"),
  category: document.querySelector("#category"),
  isbn: document.querySelector("#isbn"),
  borrower: document.querySelector("#borrower"),
  searchBooks: document.querySelector("#searchBooks"),
  statusFilter: document.querySelector("#statusFilter"),
  categoryFilter: document.querySelector("#categoryFilter"),
  bookTable: document.querySelector("#bookTable"),
  emptyState: document.querySelector("#emptyState"),
  resultCount: document.querySelector("#resultCount"),
  totalBooks: document.querySelector("#totalBooks"),
  availableBooks: document.querySelector("#availableBooks"),
  issuedBooks: document.querySelector("#issuedBooks"),
  categoryCount: document.querySelector("#categoryCount"),
};

elements.openAddBook.addEventListener("click", () => openBookDialog());
elements.closeDialog.addEventListener("click", closeBookDialog);
elements.cancelForm.addEventListener("click", closeBookDialog);
elements.bookForm.addEventListener("submit", saveBook);
elements.searchBooks.addEventListener("input", render);
elements.statusFilter.addEventListener("change", render);
elements.categoryFilter.addEventListener("change", render);
elements.bookTable.addEventListener("click", handleTableAction);

render();

function loadBooks() {
  const storedBooks = localStorage.getItem(STORAGE_KEY);

  if (!storedBooks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBooks));
    return seedBooks;
  }

  try {
    return JSON.parse(storedBooks);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBooks));
    return seedBooks;
  }
}

function persistBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function openBookDialog(book = null) {
  elements.bookForm.reset();
  elements.bookId.value = book?.id ?? "";
  elements.dialogTitle.textContent = book ? "Edit Book" : "Add Book";
  elements.title.value = book?.title ?? "";
  elements.author.value = book?.author ?? "";
  elements.category.value = book?.category ?? "";
  elements.isbn.value = book?.isbn ?? "";
  elements.borrower.value = book?.borrower ?? "";
  elements.bookDialog.showModal();
  elements.title.focus();
}

function closeBookDialog() {
  elements.bookDialog.close();
}

function saveBook(event) {
  event.preventDefault();

  const formBook = {
    id: elements.bookId.value || createId(),
    title: elements.title.value.trim(),
    author: elements.author.value.trim(),
    category: elements.category.value.trim(),
    isbn: elements.isbn.value.trim(),
    borrower: elements.borrower.value.trim(),
  };

  if (elements.bookId.value) {
    books = books.map((book) => (book.id === formBook.id ? formBook : book));
  } else {
    books = [formBook, ...books];
  }

  persistBooks();
  closeBookDialog();
  render();
}

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const book = books.find((item) => item.id === button.dataset.id);
  if (!book) return;

  if (button.dataset.action === "edit") {
    openBookDialog(book);
  }

  if (button.dataset.action === "delete") {
    const confirmed = confirm(`Delete "${book.title}" from the library?`);
    if (!confirmed) return;
    books = books.filter((item) => item.id !== book.id);
    persistBooks();
    render();
  }

  if (button.dataset.action === "toggle") {
    if (book.borrower) {
      book.borrower = "";
    } else {
      const borrower = prompt("Borrower name");
      if (!borrower?.trim()) return;
      book.borrower = borrower.trim();
    }

    persistBooks();
    render();
  }
}

function getFilteredBooks() {
  const searchTerm = elements.searchBooks.value.trim().toLowerCase();
  const status = elements.statusFilter.value;
  const category = elements.categoryFilter.value;

  return books.filter((book) => {
    const searchableText = `${book.title} ${book.author} ${book.isbn}`.toLowerCase();
    const matchesSearch = searchableText.includes(searchTerm);
    const matchesStatus =
      status === "all" ||
      (status === "available" && !book.borrower) ||
      (status === "issued" && book.borrower);
    const matchesCategory = category === "all" || book.category === category;

    return matchesSearch && matchesStatus && matchesCategory;
  });
}

function render() {
  const categories = [...new Set(books.map((book) => book.category))].sort();

  renderCategoryOptions(categories);
  const filteredBooks = getFilteredBooks();
  renderStats(categories.length);
  renderBooks(filteredBooks);
}

function renderCategoryOptions(categories) {
  const selectedCategory = elements.categoryFilter.value;
  elements.categoryFilter.innerHTML = '<option value="all">All categories</option>';

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    elements.categoryFilter.append(option);
  });

  elements.categoryFilter.value = categories.includes(selectedCategory) ? selectedCategory : "all";
}

function renderStats(categoryCount) {
  const issuedBooks = books.filter((book) => book.borrower).length;
  elements.totalBooks.textContent = books.length;
  elements.availableBooks.textContent = books.length - issuedBooks;
  elements.issuedBooks.textContent = issuedBooks;
  elements.categoryCount.textContent = categoryCount;
}

function renderBooks(filteredBooks) {
  elements.bookTable.innerHTML = "";
  elements.emptyState.hidden = filteredBooks.length > 0;
  elements.resultCount.textContent = `${filteredBooks.length} ${
    filteredBooks.length === 1 ? "book" : "books"
  } shown`;

  const rows = filteredBooks.map((book) => {
    const row = document.createElement("tr");
    const status = book.borrower ? "issued" : "available";

    row.innerHTML = `
      <td>
        <div class="book-title">
          ${escapeHtml(book.title)}
          <span>${escapeHtml(book.author)}</span>
        </div>
      </td>
      <td>${escapeHtml(book.category)}</td>
      <td>${escapeHtml(book.isbn)}</td>
      <td><span class="status-pill ${status}">${status}</span></td>
      <td>${book.borrower ? escapeHtml(book.borrower) : "None"}</td>
      <td>
        <div class="row-actions">
          <button class="ghost-action" type="button" data-action="toggle" data-id="${book.id}">
            ${book.borrower ? "Return" : "Issue"}
          </button>
          <button class="secondary-action" type="button" data-action="edit" data-id="${book.id}">
            Edit
          </button>
          <button class="danger-action" type="button" data-action="delete" data-id="${book.id}">
            Delete
          </button>
        </div>
      </td>
    `;

    return row;
  });

  elements.bookTable.append(...rows);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
