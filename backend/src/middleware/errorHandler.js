// Global error handler. Translates known client errors into 400 responses and
// everything else (database drops, unexpected crashes) into a clean 500 without
// leaking stack traces to the client. Full details are logged on the server.
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  // Malformed JSON body from express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Bad Request', message: 'Malformed JSON in request body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload Too Large', message: 'Request body is too large' });
  }

  // Mongoose schema validation / casting errors
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Bad Request', message: 'Validation failed', details });
  }
  // Unique index violation (e.g. two sign-ups with the same email at once)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Conflict', message: 'An account with this email already exists' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Bad Request', message: `Invalid value for '${err.path}'` });
  }

  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}\n`, err);

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong on the server. Please try again later.',
  });
};
