// Centralized error handler middleware
const errorHandler = (err, req, res, next) => {
  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      message: messages,
      statusCode: 400,
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      success: false,
      error: "Duplicate Entry",
      message: `${field} already exists`,
      statusCode: 409,
    });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      error: "Invalid Token",
      message: "Invalid or malformed token",
      statusCode: 401,
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      error: "Token Expired",
      message: "Your session has expired, please login again",
      statusCode: 401,
    });
  }

  // Cast error (invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: "Invalid ID",
      message: `Invalid ${err.kind} format`,
      statusCode: 400,
    });
  }

  // Custom errors with message
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.error || "Error",
      message: err.message,
      statusCode: err.statusCode,
    });
  }

  // Default error
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message,
    statusCode: 500,
  });
};

export default errorHandler;
