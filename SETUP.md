# Setup and Configuration Guide

How to set up the database, configure the environment variables (including the JWT keys),
and run the application.

## 1. Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 18 or newer | `node -v` |
| MongoDB | Local Community Server **or** a MongoDB Atlas cluster | |
| MongoDB Compass (optional) | any | to view the data |

## 2. Install dependencies

From the project root:

```bash
npm run install:all
```

This installs the root tools, `backend/` and `frontend/`.

## 3. Configure environment variables

All settings live in `backend/.env`. Create it from the template:

```bash
cp backend/.env.example backend/.env       # macOS / Linux / Git Bash
copy backend\.env.example backend\.env     # Windows Command Prompt
```

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `PORT` | No | `5000` | Port the API listens on |
| `MONGODB_URI` | **Yes** | `mongodb://127.0.0.1:27017/todo_fullstack` | Database connection string |
| `JWT_ACCESS_SECRET` | **Yes** | 128 random hex characters | Signs access tokens (Bearer header) |
| `JWT_REFRESH_SECRET` | **Yes** | 128 random hex characters, different from above | Signs refresh tokens (HttpOnly cookie) |
| `ACCESS_TOKEN_TTL` | No | `15m` | Access token lifetime |
| `REFRESH_TOKEN_TTL` | No | `7d` | Refresh token lifetime |

### Generate the JWT secret keys

Run this command **twice**, once for each secret, and paste each result into `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Example `.env`:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/todo_fullstack
JWT_ACCESS_SECRET=3f9c1e...(128 characters)
JWT_REFRESH_SECRET=a71b04...(a different 128 characters)
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
```

If a required variable is missing, the server refuses to start and names it:
`Failed to start server: Missing environment variable(s): JWT_ACCESS_SECRET ...`

`.env` is listed in `.gitignore`, so secrets are never committed to GitHub.

## 4. Start the database

**Local MongoDB:** make sure the MongoDB server is running on port 27017.
For example, start the MongoDB Windows service, or run `mongod --dbpath <data folder>`.

**MongoDB Atlas:** create a free cluster, add a database user, allow your IP address under
*Network Access*, then use the `mongodb+srv://...` connection string as `MONGODB_URI`,
with `/todo_fullstack` as the database name.

## 5. Run the application

### Development (two servers, hot reload)

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend (React + Vite) | http://localhost:5173 |
| Backend API | http://localhost:5000/api |

The Vite dev server forwards every `/api` request to the backend. The browser therefore sees one
origin, and the HttpOnly refresh cookie works without any CORS configuration.

### Production (one server)

```bash
npm run build     # builds the React app into frontend/dist
npm start         # Express serves the API and the built app on http://localhost:5000
```

## 6. Database initialization and connection proof

No manual database setup is needed. Mongoose creates everything on first use:

| Collection | Created when | Notes |
|---|---|---|
| `users` | first sign-up | unique index on `email`; passwords stored as bcrypt hashes |
| `tasks` | first task is added | each task has an `owner` field linking it to a user |

**Verify the connection.** When the backend starts, the terminal shows:

```
MongoDB connected
API server running on http://localhost:5000
```

Opening http://localhost:5000/api/health returns `{"status":"ok"}`.

**Verify the data in MongoDB Compass:**
1. Connect to `mongodb://127.0.0.1:27017`.
2. Open the `todo_fullstack` database.
3. `users` shows the registered account. The `password` field is a hash such as `$2b$12$...`, never the plain text.
4. `tasks` shows the tasks, each with an `owner` ObjectId that matches the user's `_id`.
5. **Indexes** tab of `users`: an `email_1` index marked **UNIQUE**.

## 7. Test the API without the frontend

- **Postman:** import `postman/ToDo_FullStack.postman_collection.json`. Run **Auth → Register**
  (first time) or **Auth → Log in**. The token is saved automatically and used by every request in **Tasks**.
- **VS Code REST Client:** open `api.http` and run *Log in* first.

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `connect ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running. Start it, then restart the backend. |
| `Missing environment variable(s)` | `backend/.env` is missing or incomplete. See step 3. |
| Frontend shows "Cannot reach the server" | The backend isn't running on port 5000. |
| `Too many attempts` on login | The rate limit is 20 tries per 15 minutes. Wait, or restart the backend. |
| `vite build` fails with "Application Control policy has blocked this file" (Windows Smart App Control) | Already handled: `frontend/package.json` uses Rollup's WebAssembly build via `overrides`. Delete `frontend/node_modules` and run `npm install --prefix frontend` again. |
