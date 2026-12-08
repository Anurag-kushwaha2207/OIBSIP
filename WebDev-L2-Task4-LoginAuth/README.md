# Full-Stack Login Authentication System

A session-based authentication system built with **Node.js**, **Express**, **express-session**, and **bcryptjs** for **Oasis Infobyte Web Development & Designing (Level 2, Task 4)**.

## What It Does

- **Registration (`/register`):** Collects Full Name, Username/Email, Password, and Confirm Password. Validates input on both client and server (valid email or 3–30 char username, minimum 8-character password containing at least one digit), prevents duplicate accounts (`409`), and hashes passwords with `bcryptjs` (12 salt rounds) before saving to `data/users.json`.
- **Login (`/login`):** Verifies credentials against stored bcrypt hashes, regenerates the session ID on sign-in, and returns a single generic error (`"Invalid credentials. Please try again."`) if either the account or password is wrong.
- **Protected Dashboard (`/dashboard`):** Guarded by server-side `requireAuthPage` middleware before static file serving, so direct visits without an active session redirect straight to `/login`. Displays the signed-in user's details, login timestamp, and active session status.
- **Logout (`/logout`):** Destroys the session on the server, clears the `oibsip.sid` `HttpOnly` cookie, sets `Cache-Control: no-store` on protected responses, and sends the user back to `/login`.

## Endpoints

| Method | Path | Protected | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | No | Entry page with links to Login, Register, and Dashboard |
| `GET` | `/register`, `/register.html` | No | Registration form |
| `GET` | `/login`, `/login.html` | No | Login form |
| `GET` | `/dashboard`, `/dashboard.html` | Yes | Protected user dashboard |
| `POST` | `/api/register` | No | Creates a new hashed user record |
| `POST` | `/api/login` | No | Authenticates user and starts session |
| `GET` | `/api/me` | Yes | Returns current user profile and session metadata |
| `POST` / `GET` | `/logout` | No | Ends session and clears cookie |

## Folder Layout

```text
WebDev-L2-Task4-LoginAuth/
├── package.json
├── server.js
├── .gitignore
├── README.md
└── public/
    ├── index.html
    ├── register.html
    ├── login.html
    ├── dashboard.html
    ├── style.css
    └── script.js
```

## Running Locally

```bash
cd WebDev-L2-Task4-LoginAuth
npm install
npm start
```

Open `http://localhost:5050` in your browser. You can optionally create a `.env` file to override `PORT` (defaults to `5050`) or `SESSION_SECRET`.

## Author

Anurag Kushwaha
