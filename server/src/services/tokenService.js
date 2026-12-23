import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const ALGORITHM = 'HS256';

export function createToken(userId) {
  return jwt.sign({}, env.jwtSecret, {
    algorithm: ALGORITHM,
    subject: String(userId),
    expiresIn: env.jwtExpiresIn,
  });
}

// Returns the user id, or null if the token is invalid or expired.
export function readToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] }).sub ?? null;
  } catch {
    return null;
  }
}
