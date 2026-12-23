import ApiError from '../utils/ApiError.js';

// Use after requireAuth.
export default function requireAdmin(req, res, next) {
  if (!req.user.isAdmin) throw new ApiError(403, 'Only administrators can do this');
  next();
}
