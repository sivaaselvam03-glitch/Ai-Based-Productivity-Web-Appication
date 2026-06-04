export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = error.message || "Server error.";

  if (error.name === "CastError") {
    statusCode = 404;
    message = "Resource not found.";
  }

  if (error.name === "SequelizeValidationError") {
    statusCode = 422;
    message = error.errors?.[0]?.message ?? "Validation failed.";
  }

  if (error.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    const field = error.errors?.[0]?.path ?? "field";
    message = `An account with that ${field} already exists.`;
  }

  if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  if (error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
  }

  if (error.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "Profile image is too large.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack
  });
}
