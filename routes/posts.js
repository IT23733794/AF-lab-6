const express = require("express");
const multer = require("multer");
const path = require("path");
const store = require("../data/store");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../public/uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// GET all posts (public, with pagination)
router.get("/", (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const start = (page - 1) * limit;
  const end = start + limit;

  const paginatedPosts = store.posts.slice(start, end);

  res.json({
    page,
    limit,
    total: store.posts.length,
    totalPages: Math.ceil(store.posts.length / limit),
    posts: paginatedPosts,
  });
});

// GET a single post by ID (public)
router.get("/:id", (req, res) => {
  const post = store.posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ message: "Post not found." });
  res.json(post);
});

// CREATE a new post (protected - requires JWT)
router.post("/", authMiddleware, upload.single("image"), (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required." });
  }

  const newPost = {
    id: store.postIdCounter++,
    title,
    content,
    author: req.user.username,
    image: req.file ? `/uploads/${req.file.filename}` : null,
    createdAt: new Date().toISOString(),
  };

  store.posts.push(newPost);
  res.status(201).json({ message: "Post created.", post: newPost });
});

// UPDATE a post (protected)
router.put("/:id", authMiddleware, (req, res) => {
  const post = store.posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ message: "Post not found." });

  if (post.author !== req.user.username) {
    return res.status(403).json({ message: "You can only edit your own posts." });
  }

  const { title, content } = req.body;
  if (title) post.title = title;
  if (content) post.content = content;

  res.json({ message: "Post updated.", post });
});

// DELETE a post (protected)
router.delete("/:id", authMiddleware, (req, res) => {
  const index = store.posts.findIndex((p) => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Post not found." });

  if (store.posts[index].author !== req.user.username) {
    return res.status(403).json({ message: "You can only delete your own posts." });
  }

  const deleted = store.posts.splice(index, 1);
  res.json({ message: "Post deleted.", post: deleted[0] });
});

module.exports = router;
