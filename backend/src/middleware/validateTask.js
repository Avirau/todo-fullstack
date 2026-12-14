// Request body validation for Task create/update operations.
const ALLOWED_FIELDS = ['title', 'description', 'isCompleted', 'dueDate'];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Returns a list of error messages; empty list means the body is valid.
function validateBody(body, { requireTitle }) {
  const errors = [];

  if (!isPlainObject(body)) {
    return ['Request body must be a JSON object'];
  }

  const unknown = Object.keys(body).filter((k) => !ALLOWED_FIELDS.includes(k));
  if (unknown.length) {
    errors.push(`Unknown field(s): ${unknown.join(', ')}`);
  }

  if (body.title === undefined) {
    if (requireTitle) errors.push('Title is required');
  } else if (typeof body.title !== 'string' || body.title.trim() === '') {
    errors.push('Title must be a non-empty string');
  } else if (body.title.trim().length > 100) {
    errors.push('Title cannot exceed 100 characters');
  }

  if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') {
    errors.push('Description must be a string');
  }

  if (body.isCompleted !== undefined && typeof body.isCompleted !== 'boolean') {
    errors.push('isCompleted must be a boolean (true or false)');
  }

  if (body.dueDate !== undefined && body.dueDate !== null) {
    const valid =
      (typeof body.dueDate === 'string' || typeof body.dueDate === 'number') &&
      !Number.isNaN(new Date(body.dueDate).getTime());
    if (!valid) errors.push('dueDate must be a valid date (e.g. 2026-12-31 or ISO 8601)');
  }

  return errors;
}

function makeValidator(options) {
  return (req, res, next) => {
    const errors = validateBody(req.body, options);
    if (options.requireNonEmpty && errors.length === 0 && Object.keys(req.body).length === 0) {
      errors.push('Request body must contain at least one field to update');
    }
    if (errors.length) {
      return res.status(400).json({ error: 'Bad Request', message: 'Validation failed', details: errors });
    }
    next();
  };
}

module.exports = {
  validateCreate: makeValidator({ requireTitle: true }),
  validateReplace: makeValidator({ requireTitle: true }),
  validatePatch: makeValidator({ requireTitle: false, requireNonEmpty: true }),
};
