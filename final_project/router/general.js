const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({ message: "Unable to register user. Username and password are required." });
  }
  if (!isValid(username)) {
    return res.status(404).json({ message: "User already exists!" });
  }
  users.push({ username: username, password: password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// ---------------------------------------------------------------------------
// Promise helpers: each lookup returns a Promise that resolves with the books
// or rejects when nothing matches. The routes below use them with async/await.
// ---------------------------------------------------------------------------
const getAllBooks = () => new Promise((resolve) => resolve(books));

const getBookByISBN = (isbn) => new Promise((resolve, reject) => {
  if (books[isbn]) {
    resolve(books[isbn]);
  } else {
    reject(new Error(`Book with ISBN ${isbn} not found`));
  }
});

const getBooksByAuthor = (author) => new Promise((resolve, reject) => {
  const matches = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
      matches[isbn] = books[isbn];
    }
  });
  Object.keys(matches).length ? resolve(matches) : reject(new Error(`No books found by author ${author}`));
});

const getBooksByTitle = (title) => new Promise((resolve, reject) => {
  const matches = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
      matches[isbn] = books[isbn];
    }
  });
  Object.keys(matches).length ? resolve(matches) : reject(new Error(`No books found with title ${title}`));
});

// Get the book list available in the shop (Task 10: async/await with a Promise)
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await getAllBooks();
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Get book details based on ISBN (Task 11: Promise callbacks)
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  getBookByISBN(isbn)
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err.message }));
});
  
// Get book details based on author (Task 12: async/await)
public_users.get('/author/:author', async function (req, res) {
  try {
    const result = await getBooksByAuthor(req.params.author);
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (err) {
    return res.status(404).json({ message: err.message });
  }
});

// Get all books based on title (Task 13: async/await)
public_users.get('/title/:title', async function (req, res) {
  try {
    const result = await getBooksByTitle(req.params.title);
    return res.status(200).send(JSON.stringify(result, null, 4));
  } catch (err) {
    return res.status(404).json({ message: err.message });
  }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// ---------------------------------------------------------------------------
// Axios client functions (Tasks 10-13): fetch the same data over HTTP from the
// running server, using async/await and Promise callbacks with Axios.
// ---------------------------------------------------------------------------

// Task 10: get all books with async/await and Axios
const fetchAllBooks = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching all books: ${error.message}`);
  }
};

// Task 11: get book details by ISBN with Promise callbacks and Axios
const fetchBookByISBN = (isbn) => {
  return axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then((response) => response.data)
    .catch((error) => {
      throw new Error(`Error fetching book with ISBN ${isbn}: ${error.message}`);
    });
};

// Task 12: get book details by author with async/await and Axios
const fetchBooksByAuthor = async (author) => {
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching books by author ${author}: ${error.message}`);
  }
};

// Task 13: get book details by title with async/await and Axios
const fetchBooksByTitle = async (title) => {
  try {
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching books with title ${title}: ${error.message}`);
  }
};

module.exports.general = public_users;
module.exports.fetchAllBooks = fetchAllBooks;
module.exports.fetchBookByISBN = fetchBookByISBN;
module.exports.fetchBooksByAuthor = fetchBooksByAuthor;
module.exports.fetchBooksByTitle = fetchBooksByTitle;
