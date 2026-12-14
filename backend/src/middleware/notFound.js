// Catches requests to routes that do not exist.
module.exports = function notFound(req, res) {
  res.status(404).json({ error: 'Not Found', message: `Route ${req.method} ${req.originalUrl} not found` });
};
