// Authentication routes.
const express = require('express');
const rateLimit = require('express-rate-limit');
const controller = require('../controllers/authController');
const requireAuth = require('../middleware/requireAuth');
const { validateRegister, validateLogin } = require('../middleware/validateAuth');

const router = express.Router();

// Slow down password guessing: 20 login/register attempts per 15 minutes per IP.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: 'Too Many Requests', message: 'Too many attempts. Please try again in a few minutes.' },
});

router.post('/register', authLimiter, validateRegister, controller.register);
router.post('/login', authLimiter, validateLogin, controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.get('/me', requireAuth, controller.me);

module.exports = router;
