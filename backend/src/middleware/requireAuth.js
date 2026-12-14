// Protects routes: requires a valid "Authorization: Bearer <token>" header.
const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokens');

function unauthorized(res, message) {
  res.set('WWW-Authenticate', 'Bearer');
  return res.status(401).json({ error: 'Unauthorized', message });
}

module.exports = async function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return unauthorized(res, 'Authentication required. Please log in.');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token.';
    return unauthorized(res, message);
  }

  // Make sure the account still exists.
  const user = await User.findById(payload.sub);
  if (!user) return unauthorized(res, 'Account no longer exists.');

  req.user = user;
  next();
};
