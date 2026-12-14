# To-Do List: Full-Stack Application

A full-stack To-Do List application with a **React** frontend and a **Node.js / Express / MongoDB** REST API,
secured with **JSON Web Token (JWT)** authentication.

## Features

**Authentication**
- Sign-up and login pages connected to the backend's JWT system
- Short-lived access token (15 min) kept **in memory only** and sent as `Authorization: Bearer <token>`
- Long-lived refresh token (7 days) stored in an **HttpOnly, SameSite=Strict cookie** that JavaScript cannot read,
  so the session survives a page reload
- Expired access tokens are renewed automatically and the failed request is retried
- Protected dashboard: logged-out users are redirected to `/login`
- Passwords hashed with bcrypt; logout revokes all refresh tokens; login is rate-limited

**Tasks (full CRUD)**
- Accessible form to add tasks with title, description and due date
- Each task card shows its saved title, description and due date, with an "Overdue" badge when it's late
- Mark tasks complete or not complete with a checkbox; edit them inline
- Delete with confirmation: the task leaves the list **only after the server confirms** the deletion
- Filter by All / Active / Completed, which uses the API's `?completed=` query
- Every user sees only their own tasks

**User experience**
- Loading skeletons while data is fetched
- Notification bars for success and error messages that never break the page
- Error state with a "Try again" button if tasks can't be loaded
- Responsive layout (desktop and mobile) with automatic light and dark mode

## Project structure

```
├── backend/                     Express REST API
│   ├── server.js                Entry point (connects to MongoDB, starts server)
│   ├── .env.example             Environment variable template
│   └── src/
│       ├── app.js               Middleware, routes, serves the built frontend
│       ├── config/              env.js (settings), db.js (MongoDB connection)
│       ├── models/              User.js, Task.js (Mongoose schemas)
│       ├── controllers/         authController.js, taskController.js
│       ├── routes/              authRoutes.js, taskRoutes.js
│       ├── middleware/          requireAuth (JWT check), validation, 404, error handler
│       └── utils/tokens.js      JWT signing and refresh cookie helpers
├── frontend/                    React app (Vite)
│   ├── vite.config.js           Dev server; forwards /api to the backend
│   └── src/
│       ├── api/client.js        Fetch wrapper: Bearer header, token refresh, errors
│       ├── context/             AuthContext (session), ToastContext (notifications)
│       ├── components/          ProtectedRoute, TaskForm, TaskItem, skeletons
│       ├── pages/               LoginPage, RegisterPage, DashboardPage
│       └── index.css            Styles
├── postman/                     Postman collection (auth + tasks)
├── api.http                     Sample requests for VS Code REST Client
├── SETUP.md                     Database and environment setup guide
└── package.json                 Scripts to run everything together
```

## Quick start

```bash
npm run install:all                    # install root, backend and frontend packages
cp backend/.env.example backend/.env   # then fill in the values (see SETUP.md)
npm run dev                            # backend on :5000 + frontend on :5173
```

Open **http://localhost:5173**. Full instructions are in **[SETUP.md](SETUP.md)**.

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account → `201` |
| POST | `/api/auth/login` | No | Log in → `200` `{ user, accessToken }` + refresh cookie |
| POST | `/api/auth/refresh` | Cookie | New access token → `200` |
| POST | `/api/auth/logout` | Cookie | Log out → `200` |
| GET | `/api/auth/me` | Bearer | Current user → `200` |
| POST | `/api/tasks` | Bearer | Create task → `201` |
| GET | `/api/tasks?completed=true\|false` | Bearer | List tasks → `200` |
| GET | `/api/tasks/:id` | Bearer | Get one task → `200` / `404` |
| PUT | `/api/tasks/:id` | Bearer | Replace task → `200` / `404` |
| PATCH | `/api/tasks/:id` | Bearer | Update fields → `200` / `404` |
| DELETE | `/api/tasks/:id` | Bearer | Delete task → `200` / `404` |

Errors use JSON such as `{ "error": "Unauthorized", "message": "..." }`, with status codes
`400` (validation), `401` (not logged in), `404`, `409` (email taken), `429` (too many attempts) and `500`.

## Tech stack

React 18, React Router 7, Vite 6 · Node.js, Express 5, Mongoose 9, MongoDB · jsonwebtoken, bcryptjs,
helmet, cookie-parser, express-rate-limit
