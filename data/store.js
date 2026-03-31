// In-memory data store (no database needed)
const users = [];
const posts = [];

let postIdCounter = 1;
let userIdCounter = 1;

module.exports = { users, posts, postIdCounter, userIdCounter };
