import { getUserFromToken } from '../services/authService.js';
import ApiError from '../utils/ApiError.js';

// Sets req.user for routes that need a logged-in user.
export default async function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('Authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please log in to continue');

  req.user = await getUserFromToken(token);
  next();
}
