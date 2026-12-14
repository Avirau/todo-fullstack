// Authentication handlers: register, login, refresh, logout, current user.
const User = require('../models/User');
const {
  REFRESH_COOKIE,
  signAccessToken,
  setRefreshCookie,
  clearRefreshCookie,
  verifyRefreshToken,
} = require('../utils/tokens');

// Sends the access token in the body and the refresh token as an HttpOnly cookie.
function sendSession(res, user, status = 200) {
  setRefreshCookie(res, user);
  res.status(status).json({ user, accessToken: signAccessToken(user) });
}

// POST /api/auth/register
exports.register = async (req, res) => {
  const email = req.body.email.trim().toLowerCase();

  if (await User.exists({ email })) {
    return res.status(409).json({ error: 'Conflict', message: 'An account with this email already exists' });
  }

  const user = await User.create({ name: req.body.name, email, password: req.body.password });
  sendSession(res, user, 201);
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select('+password +tokenVersion');

  // Same message for unknown email and wrong password, so attackers can't probe for accounts.
  if (!user || !(await user.comparePassword(req.body.password))) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid email or password' });
  }

  sendSession(res, user);
};

// POST /api/auth/refresh: swaps a valid refresh cookie for a new access token.
exports.refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  const fail = () => {
    clearRefreshCookie(res);
    return res.status(401).json({ error: 'Unauthorized', message: 'Session expired. Please log in again.' });
  };

  if (!token) return fail();

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    return fail();
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user || user.tokenVersion !== payload.ver) return fail();

  sendSession(res, user); // rotates the refresh cookie too
};

// POST /api/auth/logout: invalidates all refresh tokens for this user and clears the cookie.
exports.logout = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await User.updateOne({ _id: payload.sub }, { $inc: { tokenVersion: 1 } });
    } catch {
      // Token already invalid: nothing to revoke.
    }
  }
  clearRefreshCookie(res);
  res.status(200).json({ message: 'Logged out' });
};

// GET /api/auth/me
exports.me = (req, res) => {
  res.status(200).json({ user: req.user });
};
