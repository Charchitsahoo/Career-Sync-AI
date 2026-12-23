import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

const { MongoNetworkError, MongoServerSelectionError } = mongoose.mongo;

// Turns errors from libraries into ones with a message that is safe to show.
function toApiError(error) {
  if (error instanceof ApiError) return error;

  // From express.json()
  if (error.type === 'entity.too.large') return new ApiError(413, 'The request is too large');
  if (error.type === 'entity.parse.failed') return new ApiError(400, 'The request is not valid JSON');

  // The database went away while the request was running.
  if (error instanceof MongoNetworkError || error instanceof MongoServerSelectionError) {
    console.error(`Database error: ${error.message}`);
    return new ApiError(503, 'The database is unavailable. Please try again shortly.');
  }

  if (error.statusCode >= 400 && error.statusCode < 500) {
    return new ApiError(error.statusCode, 'The request could not be processed');
  }

  // Only the stack: the full error object can hold personal data.
  console.error(error.stack ?? error);
  return new ApiError(500, 'Something went wrong on the server. Please try again.');
}

// Express identifies error middleware by its four arguments.
export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const { statusCode, message, errors } = toApiError(err);
  res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });
}
