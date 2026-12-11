const { validationResult } = require("express-validator");

/**
 * Middleware to handle express-validator errors uniformly.
 */
function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array();
    return res.status(400).json({
      success: false,
      message: errors[0].msg,
      errors,
    });
  }
  return next();
}

module.exports = { validateRequest };
