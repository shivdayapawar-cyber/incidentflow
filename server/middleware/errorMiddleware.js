const { logger } = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  // Log the error with request context
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    status: err.status || 500,
    requestId: req.headers['x-request-id'] || 'unknown'
  });

  // Determine status code
  const status = err.status || 500;

  // Standardized error response
  const errorResponse = {
    success: false,
    error: err.name || 'ServerError',
    message: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString(),
    path: req.path
  };

  // Don't expose stack traces in production
  if (process.env.NODE_ENV !== 'production') {
    errorResponse.stack = err.stack;
  }

  res.status(status).json(errorResponse);
};

module.exports = { errorHandler };