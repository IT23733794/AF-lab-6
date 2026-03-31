# SE3040 Lab 06 - Social Media Platform with Express.js

A simple social media REST API built with Express.js using in-memory storage.

## Setup

```bash
npm install
node server.js
```

Server runs at: http://localhost:3000

## Features

- RESTful CRUD API for posts
- JWT-based user authentication
- Image upload (multer)
- EJS template rendering (home page)
- Pagination

## API Endpoints

### Auth

**Register:**
```
POST /api/auth/register
Body: { "username": "john", "password": "1234" }
```

**Login:**
```
POST /api/auth/login
Body: { "username": "john", "password": "1234" }
Response: { "token": "eyJhb..." }
```

### Posts

**Get all posts (with pagination):**
```
GET /api/posts?page=1&limit=5
```

**Get single post:**
```
GET /api/posts/:id
```

**Create post (requires JWT):**
```
POST /api/posts
Headers: Authorization: Bearer <token>
Body (form-data): title, content, image (file - optional)
```

**Update post (requires JWT):**
```
PUT /api/posts/:id
Headers: Authorization: Bearer <token>
Body: { "title": "Updated", "content": "New content" }
```

**Delete post (requires JWT):**
```
DELETE /api/posts/:id
Headers: Authorization: Bearer <token>
```

## Testing with Postman

1. Register a user via POST /api/auth/register
2. Login via POST /api/auth/login → copy the token
3. Create a post via POST /api/posts with Authorization: Bearer <token>
4. Visit http://localhost:3000 in browser to see posts rendered with EJS
