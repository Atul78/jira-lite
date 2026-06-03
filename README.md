# 🗂️ Jira Lite — MERN Stack Project Management Tool

A lightweight Jira clone built with the MERN stack (MongoDB, Express, React, Node.js).

## 📁 Project Structure

```
jira-lite/
├── backend/          ← Express + MongoDB API
└── frontend/         ← React App
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local) or MongoDB Atlas URI

---

## ⚙️ Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env and add your MONGO_URI and JWT_SECRET

# Run in development
npm run dev

# Run in production
npm start
```

Backend runs on: `http://localhost:5000`

---

## 💻 Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000/api  (already set)

# Start development server
npm start

# Build for production
npm run build
```

Frontend runs on: `http://localhost:3000`

---

## 🌐 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Projects
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/projects | Get all projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Get project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |

### Tasks
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/tasks?project=id | Get tasks (filter by project) |
| POST | /api/tasks | Create task |
| GET | /api/tasks/:id | Get task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| POST | /api/tasks/:id/comments | Add comment |

---

## ✨ Features

- 🔐 JWT Authentication (Register/Login)
- 📋 Project Management (Create, List, Delete)
- 🗃️ Task Management (CRUD)
- 🏄 Kanban Board with Drag & Drop
- 📝 Backlog List with Filters
- 🏷️ Task Types: Bug, Feature, Task, Improvement
- ⚡ Priority Levels: Low, Medium, High, Critical
- 💬 Comments on Tasks
- 📊 Dashboard with Stats
- 📱 Responsive Design

---

## 🛠️ Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs  
**Frontend:** React 18, React Router v6, Axios, @hello-pangea/dnd (drag & drop), react-hot-toast

---

## 🔧 Environment Variables

### Backend (.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/jiralite
JWT_SECRET=your_super_secret_key
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```
