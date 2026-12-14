// JWT helpers: short-lived access tokens (sent as Bearer header) and
// long-lived refresh tokens (kept in an HttpOnly cookie the browser JS cannot read).
const jwt = require('jsonwebtoken');
const { jwt: jwtConfig, isProduction } = require('../config/env');

const REFRESH_COOKIE = 'refreshToken';

function signAccessToken(user) {
  return jwt.sign({ sub: user.id }, jwtConfig.accessSecret, { expiresIn: jwtConfig.accessTtl });
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user.id, ver: user.tokenVersion ?? 0 }, jwtConfig.refreshSecret, {
    expiresIn: jwtConfig.refreshTtl,
  });
}

const refreshCookieOptions = {
  httpOnly: true, // not readable from JavaScript (protects against XSS token theft)
  secure: isProduction, // HTTPS only in production
  sameSite: 'strict', // not sent on cross-site requests (CSRF protection)
  path: '/api/auth', // only sent to the auth endpoints
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setRefreshCookie(res, user) {
  res.cookie(REFRESH_COOKIE, signRefreshToken(user), refreshCookieOptions);
}

function clearRefreshCookie(res) {
  const { maxAge, ...options } = refreshCookieOptions;
  res.clearCookie(REFRESH_COOKIE, options);
}

module.exports = {
  REFRESH_COOKIE,
  signAccessToken,
  setRefreshCookie,
  clearRefreshCookie,
  verifyAccessToken: (token) => jwt.verify(token, jwtConfig.accessSecret),
  verifyRefreshToken: (token) => jwt.verify(token, jwtConfig.refreshSecret),
};
