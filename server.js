// --- IMPORTS ---
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

// --- APP SETUP ---
const app = express();
app.use(express.json());
app.use(cors());

// ✅ Serve frontend files
app.use(express.static(path.join(__dirname, "../Frontend")));

// --- DATABASE CONNECTION ---
const db = new sqlite3.Database("./library.db", (err) => {
  if (err) {
    console.error("❌ Error connecting to database:", err.message);
  } else {
    console.log("✅ Connected to SQLite database");
  }
});

// --- ROOT ROUTE ---
app.get("/", (req, res) => {
  res.send("✅ Welcome to Library Management System API!");
});

// --- CREATE BOOK TABLE ---
db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      available INTEGER DEFAULT 1
    )`
  );
});

// --- ROUTE: Get all books ---
app.get("/books", (req, res) => {
  db.all("SELECT * FROM books", [], (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

// --- ROUTE: Add new book ---
app.post("/books", (req, res) => {
  const { title, author } = req.body;
  db.run(
    `INSERT INTO books (title, author) VALUES (?, ?)`,
    [title, author],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ id: this.lastID, title, author, available: 1 });
    }
  );
});

// --- ROUTE: Delete a book by id ---
app.delete("/books/:id", (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM books WHERE id = ?`, [id], function (err) {
    if (err) res.status(500).json({ error: err.message });
    else res.json({ message: `Book with ID ${id} deleted.` });
  });
});

// --- ROUTE: Issue a book ---
app.post("/issue", (req, res) => {
  const { book, user, issueDate, returnDate } = req.body;

  db.run(
    `CREATE TABLE IF NOT EXISTS issued_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book TEXT,
      user TEXT,
      issueDate TEXT,
      returnDate TEXT
    )`
  );

  db.run(
    `INSERT INTO issued_books (book, user, issueDate, returnDate) VALUES (?, ?, ?, ?)`,
    [book, user, issueDate, returnDate],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ message: "Book issued successfully!" });
    }
  );
});

// --- ROUTE: Add Fine Record ---
app.post("/fine", (req, res) => {
  const { bookName, dueDate, returnDate, fineAmount } = req.body;
  db.run(
    `CREATE TABLE IF NOT EXISTS fines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bookName TEXT,
      dueDate TEXT,
      returnDate TEXT,
      fineAmount INTEGER
    )`
  );

  db.run(
    `INSERT INTO fines (bookName, dueDate, returnDate, fineAmount) VALUES (?, ?, ?, ?)`,
    [bookName, dueDate, returnDate, fineAmount],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else
        res.json({
          message: "Fine record added successfully!",
          id: this.lastID,
        });
    }
  );
});

// --- ROUTE: Get all Fine Records ---
app.get("/fine", (req, res) => {
  db.all(`SELECT * FROM fines`, [], (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

// --- ROUTE: Add Membership ---
app.post("/membership", (req, res) => {
  const { name, email, phone, planType, joinDate, expiryDate } = req.body;

  db.run(
    `CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT,
      phone TEXT,
      planType TEXT,
      joinDate TEXT,
      expiryDate TEXT
    )`
  );

  db.run(
    `INSERT INTO memberships (name, email, phone, planType, joinDate, expiryDate)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, email, phone, planType, joinDate, expiryDate],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else
        res.json({
          message: "Membership added successfully!",
          id: this.lastID,
        });
    }
  );
});

// --- ROUTE: Get All Memberships ---
app.get("/membership", (req, res) => {
  db.all(`SELECT * FROM memberships`, [], (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

app.delete("/books/:id", (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM books WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error(err.message);
      res.status(500).json({ error: err.message });
    } else {
      res.json({ message: `Book with ID ${id} deleted successfully!` });
    }
  });
});

// --- SERVER LISTEN ---
app.listen(8081, () => {
  console.log("🚀 Server running on port 8081...");
});
