const express = require("express");
const path = require("path");
const { engine } = require("express-handlebars");
const postRoutes = require("./routes/posts");
const authRoutes = require("./routes/auth");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// Handlebars engine
app.engine("hbs", engine({
  extname: ".hbs",
  defaultLayout: "main",
  layoutsDir: path.join(__dirname, "views/layouts"),
  partialsDir: path.join(__dirname, "views/partials"),
}));
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

function buildPagination(total, limit, currentPage) {
  const totalPages = Math.ceil(total / limit);
  const pages = Array.from({ length: totalPages }, (_, i) => ({
    num: i + 1,
    active: i + 1 === currentPage,
  }));
  return {
    totalPages,
    pages,
    hasPrev: currentPage > 1,
    hasNext: currentPage < totalPages,
    prevPage: currentPage - 1,
    nextPage: currentPage + 1,
  };
}

// Home
app.get("/", (req, res) => {
  const { posts } = require("./data/store");
  const page = parseInt(req.query.page) || 1;
  const limit = 5;
  const start = (page - 1) * limit;
  const paginatedPosts = posts.slice(start, start + limit).map((p) => ({
    ...p,
    createdAtFormatted: new Date(p.createdAt).toLocaleString(),
    authorInitial: p.author ? p.author[0].toUpperCase() : "?",
  }));
  res.render("index", { posts: paginatedPosts, ...buildPagination(posts.length, limit, page) });
});

app.get("/register", (req, res) => res.render("register"));
app.get("/login", (req, res) => res.render("login"));
app.get("/create-post", (req, res) => res.render("create-post"));

app.get("/edit-post/:id", (req, res) => {
  const { posts } = require("./data/store");
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).send("Post not found.");
  res.render("edit-post", { post });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});