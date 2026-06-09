# Task Management Web Application (MERN Stack)

A high-performance, modern, and beautiful task management application built as part of the MERN Stack Internship Assignment. It provides user authentication, clean CRUD operations on tasks, status toggling, search/filter, and visual pagination.

## Features

1.  **Secure Authentication**:
    *   User registration and login.
    *   Passwords securely hashed using bcryptjs.
    *   Stateful authorization tokens using JSON Web Tokens (JWT).
    *   Protected API routes guarded by express authorization middleware.
2.  **Task Operations (CRUD)**:
    *   Create tasks with a title and optional description.
    *   Retrieve and view task lists.
    *   Edit task details (title, description, status).
    *   Delete tasks with confirmation.
3.  **Status Toggling**:
    *   Mark tasks as completed or pending directly from the task card.
    *   Dynamic visual styling changes (checked state, struck-through title, green boundaries) for completed tasks.
4.  **Bonus Features**:
    *   **Live Search**: Search tasks in real-time by title with built-in input debouncing (400ms delay to optimize server load).
    *   **Filter Tabs**: Filter tasks dynamically by status tabs: `All Tasks`, `Pending`, or `Completed`.
    *   **Offset Pagination**: Clean pagination footer to browse tasks (limited to 6 per page).
    *   **Automatic 401 Logout**: If a session expires or a token is invalid, the app automatically clears the local storage state and redirects the user to the login screen.
    *   **Premium Glassmorphic UI**: Gradient background patterns, micro-animations via Framer Motion, and Harmonious color schemes.

---

## Tech Stack

*   **Frontend**: React (Vite), Tailwind CSS v4, Framer Motion, React Icons, Axios
*   **Backend**: Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), BcryptJS
*   **Database**: MongoDB Atlas

---

## Previews

### Dashboard View
![Dashboard Preview](screenshots/dashboard.png)

### Filtered (Completed) Tasks View
![Completed Filter Preview](screenshots/completed_filter.png)

### Login View
![Login Preview](screenshots/login.png)

### Registration View
![Registration Preview](screenshots/register.png)
---

## Getting Started

### 1. Database & Environment Setup
Create a `.env` file in the **backend** directory:
```env
MONGO_URI="your_mongodb_connection_string"
JWT_SECRET="your_secret_key"
PORT=5000
```

---

### 2. Run the Backend
From the root directory, navigate into `backend` and start the server:
```bash
cd backend
npm install
node server.js
```
The server will run on `http://localhost:5000` and confirm `MongoDB Connected`.

---

### 3. Run the Frontend
From the root directory, navigate into `frontend` and start the Vite dev server:
```bash
cd frontend
npm install
npm run dev
```
The application will open at `http://localhost:5173`.
