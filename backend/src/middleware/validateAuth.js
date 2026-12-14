// Request body validation for register and login.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function badRequest(res, details) {
  return res.status(400).json({ error: 'Bad Request', message: 'Validation failed', details });
}

exports.validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};
  const errors = [];

  if (typeof name !== 'string' || name.trim() === '') errors.push('Name is required');
  else if (name.trim().length > 50) errors.push('Name cannot exceed 50 characters');

  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) errors.push('A valid email is required');

  if (typeof password !== 'string' || password.length < 8) errors.push('Password must be at least 8 characters');
  else if (password.length > 128) errors.push('Password cannot exceed 128 characters');

  if (errors.length) return badRequest(res, errors);
  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = [];
  if (typeof email !== 'string' || email.trim() === '') errors.push('Email is required');
  if (typeof password !== 'string' || password === '') errors.push('Password is required');
  if (errors.length) return badRequest(res, errors);
  next();
};
