// Rejects malformed :id path parameters before they reach the database.
const mongoose = require('mongoose');

module.exports = function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `'${req.params.id}' is not a valid task id`,
    });
  }
  next();
};
