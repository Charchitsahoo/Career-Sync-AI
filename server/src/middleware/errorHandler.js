import ApiError from '../utils/ApiError.js';

// Express identifies error middleware by its four arguments.
export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Body-parser and other http-errors set statusCode too.
  const statusCode = err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
  const isExpected = err instanceof ApiError;

  if (statusCode >= 500 && !isExpected) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: isExpected || statusCode < 500 ? err.message : 'Internal server error',
    ...(isExpected && err.errors && { errors: err.errors }),
  });
}
