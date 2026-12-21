import config from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export default function errorHandler(error, req, res, next) {
  let statusCode = error instanceof ApiError ? error.statusCode : 500;
  let message = error instanceof ApiError ? error.message : 'Internal server error';
  let details = error.details;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(error.errors).map((item) => item.message);
  } else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = 400;
    message = 'Invalid JSON request body';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'Duplicate value';
  }

  const response = { success: false, message };
  if (details) response.details = details;
  if (config.NODE_ENV === 'development' && !(error instanceof ApiError) && error.stack) {
    response.stack = error.stack;
  }
  res.status(statusCode).json(response);
}
