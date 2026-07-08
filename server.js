const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Create books table if it does not exist
async function initDatabase(retries = 10) {
  while (retries > 0) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS books (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          author TEXT NOT NULL,
          category TEXT,
          isbn TEXT,
          borrower TEXT DEFAULT '',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

      console.log("Database table checked/created");
      return;
    } catch (error) {
      retries -= 1;
      console.error(`Database not ready. Retries left: ${retries}`, error.message);

      if (retries === 0) {
        console.error("Database initialization failed:", error);
        process.exit(1);
      }

      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

initDatabase();

// Get all books
app.get("/api/books", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM books ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching books:", error);
    res.status(500).json({ error: "Failed to fetch books" });
  }
});

// Add a new book
app.post("/api/books", async (req, res) => {
  try {
    const { title, author, isbn, category, borrower } = req.body;

    if (!title || !author) {
      return res.status(400).json({ error: "Title and author are required" });
    }

    const result = await pool.query(
      `INSERT INTO books (title, author, isbn, category, borrower)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, author, isbn || "", category || "", borrower || ""]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding book:", error);
    res.status(500).json({ error: "Failed to add book" });
  }
});

// Update a book
app.put("/api/books/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, isbn, category, borrower } = req.body;

    const result = await pool.query(
      `UPDATE books
       SET title = $1, author = $2, isbn = $3, category = $4, borrower = $5
       WHERE id = $6
       RETURNING *`,
      [title, author, isbn || "", category || "", borrower || "", id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({ error: "Failed to update book" });
  }
});

// Delete a book
app.delete("/api/books/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM books WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({ error: "Failed to delete book" });
  }
});

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Library Manager is running at http://localhost:${PORT}`);
  });
});