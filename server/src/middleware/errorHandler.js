// Express identifies error middleware by its four arguments.
export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Body-parser and other http-errors set statusCode too.
  const statusCode = err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: isServerError ? 'Internal server error' : err.message,
  });
}
