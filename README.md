# SocialFeed — Mini Social Post Application

A full-stack social feed app inspired by TaskPlanet's Social Page.

## 🚀 Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React + Vite + Material UI |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| Auth | JWT + bcrypt |
| Images | Cloudinary |
| Frontend Deploy | Vercel |
| Backend Deploy | Render |

---

## 📁 Project Structure
```
3W/
├── frontend/   — React + Vite app
└── backend/    — Node.js + Express API
```

---

## ⚙️ Local Setup

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd 3W
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env
# Fill in your MongoDB URI, JWT secret, and Cloudinary credentials in .env
npm install
npm run dev
```

### 3. Frontend setup
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

App runs at: `http://localhost:5173`

---

## 🌐 Environment Variables

### Backend (`backend/.env`)
```env
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
PORT=5000
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🗄️ MongoDB Collections
Only **2 collections** are used:
- **`users`** — stores account credentials and profile info
- **`posts`** — stores all posts with embedded comments and likes arrays

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/posts` | No | Get paginated feed |
| POST | `/api/posts` | Yes | Create post (text/image) |
| PUT | `/api/posts/:id/like` | Yes | Toggle like |
| POST | `/api/posts/:id/comment` | Yes | Add comment |
| GET | `/api/posts/:id/comments` | No | Get all comments |

Query params for GET `/api/posts`: `?page=1&limit=10&sort=latest|likes|comments`

---

## ✨ Features
- 🔐 Signup / Login with JWT auth
- 📝 Create posts with text and/or image
- 🖼️ Image upload via Cloudinary
- ❤️ Like/unlike posts (optimistic UI update)
- 💬 Comment on posts (bottom drawer)
- 📊 Feed filters: Latest / Most Liked / Most Commented
- 📄 Pagination with Load More
- 🏷️ Hashtag highlighting
- 📋 Copy post link to clipboard

---

## 🚀 Deployment

### Frontend → Vercel
1. Push `frontend/` folder to GitHub
2. Import in Vercel, set `VITE_API_URL` to your Render backend URL
3. Deploy

### Backend → Render
1. Push `backend/` folder to GitHub
2. Create a new Web Service on Render
3. Set all env vars from `backend/.env.example`
4. Deploy

### Database → MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Add connection string to `MONGO_URI` in Render env vars
3. Whitelist `0.0.0.0/0` in Network Access
