/**
 * Centralized Express error handling middleware.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Mongoose duplicate key error
  if (err && err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}`,
    });
  }

  // Mongoose validation error
  if (err && err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages[0] || "Validation failed",
    });
  }

  // Invalid MongoDB ObjectId
  if (err && err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid identifier format",
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
  });
}

module.exports = errorHandler;
