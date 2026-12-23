import { rateLimit } from 'express-rate-limit';
import ApiError from '../utils/ApiError.js';

function createLimiter(options) {
  return rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new ApiError(429, 'Too many attempts. Please wait a while and try again.')),
    ...options,
  });
}

// Slows password guessing. Successful logins do not count.
export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

export const registerLimiter = createLimiter({ windowMs: 60 * 60 * 1000, limit: 20 });

// Runs after requireAuth, so the limit follows the account, not the IP.
export const uploadLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => req.user.id,
});

// Each analysis can use paid or limited Gemini quota.
export const analysisLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user.id,
});

export const atsReportLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user.id,
});

export const jobMatchLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user.id,
});

export const skillGapLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user.id,
});

export const roadmapLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user.id,
});
