import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

// Fail fast instead of letting Mongoose queue the query for 10 seconds.
export default function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== mongoose.ConnectionStates.connected) {
    throw new ApiError(503, 'The database is unavailable. Please try again shortly.');
  }
  next();
}
