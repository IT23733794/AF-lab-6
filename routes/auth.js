const express = require("express");
const jwt = require("jsonwebtoken");
const store = require("../data/store");
const { SECRET_KEY } = require("../middleware/auth");

const router = express.Router();

// Register a new user
router.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  // Check if user already exists
  const existingUser = store.users.find((u) => u.username === username);
  if (existingUser) {
    return res.status(400).json({ message: "Username already taken." });
  }

  const newUser = {
    id: store.userIdCounter++,
    username,
    password,
  };

  store.users.push(newUser);
  res.status(201).json({ message: "User registered successfully.", user: { id: newUser.id, username: newUser.username } });
});

// Login
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = store.users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: "1h" });

  res.json({ message: "Login successful.", token });
});

module.exports = router;
