// Express application: security and parsing middleware, API routes,
// the built frontend (in production), and error handlers.
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet()); // secure HTTP headers
app.use(express.json({ limit: '100kb' })); // parse JSON bodies safely
app.use(cookieParser()); // read the HttpOnly refresh-token cookie

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// API index and health check
app.get('/api', (req, res) => {
  res.status(200).json({
    name: 'To-Do REST API',
    endpoints: {
      'POST /api/auth/register': 'Create an account',
      'POST /api/auth/login': 'Log in (returns access token, sets refresh cookie)',
      'POST /api/auth/refresh': 'Get a new access token using the refresh cookie',
      'POST /api/auth/logout': 'Log out',
      'GET /api/auth/me': 'Current user (Bearer token required)',
      'POST /api/tasks': 'Create a task',
      'GET /api/tasks': 'List tasks (optional ?completed=true|false)',
      'GET /api/tasks/:id': 'Get one task',
      'PUT /api/tasks/:id': 'Replace a task',
      'PATCH /api/tasks/:id': 'Update some fields of a task',
      'DELETE /api/tasks/:id': 'Delete a task',
    },
  });
});
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Unknown /api routes -> JSON 404
app.use('/api', notFound);

// Serve the built React app (frontend/dist) when it exists, with a fallback to
// index.html so client-side routes like /login work on page refresh.
const clientDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler); // global error catcher (must be last)

module.exports = app;
