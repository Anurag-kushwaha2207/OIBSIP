# Full-Stack To-Do List Application

A full-stack task manager built with **Node.js**, **Express**, **MongoDB/Mongoose**, and **React (Vite)** for **Oasis Infobyte Web Development & Designing (Level 2, Task 3)**.

Live Frontend: https://todosetup.netlify.app/

## Stack

- **Backend:** Node.js, Express, Mongoose, CORS, dotenv
- **Frontend:** React 18, Vite, Axios
- **API Testing:** Postman collections included in the root folder

## Local Setup

### 1. Backend (`http://localhost:5000`)

```bash
cd WebDev-L2-Task3-ToDoApp/backend
npm install
```

Create a `backend/.env` file (optional if running locally without MongoDB):

```env
PORT=5000
# Add your local or Atlas MongoDB URI below if you want MongoDB persistence:
# MONGO_URI=mongodb://127.0.0.1:27017/todoapp
```

If `MONGO_URI` is not set (or MongoDB isn't running on the machine), `config/db.js` and `services/taskService.js` fall back automatically to local JSON storage at `backend/data/tasks.json` so the app runs cleanly right away.

Start the API server:

```bash
npm run dev
```

### 2. Frontend (`http://localhost:5173`)

In a second terminal:

```bash
cd WebDev-L2-Task3-ToDoApp/frontend
npm install
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000` (configured in `frontend/vite.config.js`).

## API Endpoints

- `GET /api/tasks` — List all tasks
- `GET /api/tasks/:id` — Fetch a single task
- `POST /api/tasks` — Create a task (`title` required)
- `PATCH /api/tasks/:id` — Update task fields or toggle completion
- `DELETE /api/tasks/:id` — Delete a task

## Notes from Building It

- **CORS & Proxy:** Configured both `cors` middleware on Express and a dev proxy in `vite.config.js` so local frontend/backend requests work smoothly.
- **MVC Structure:** Separated routes, controllers, models, and service logic out of `server.js` to keep database and HTTP handling independent.

## Author

Anurag Kushwaha
