import { isIP } from 'node:net';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

// Render is behind Cloudflare, so req.ip there can be a Cloudflare address that
// many people share. Cloudflare sets this header itself, so it cannot be faked.
function getClientIp(req) {
  const address = env.isRender ? req.get('CF-Connecting-IP') : null;
  return ipKeyGenerator(address && isIP(address) ? address : req.ip);
}

function createLimiter(options) {
  return rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: getClientIp,
    handler: (req, res, next) =>
      next(new ApiError(429, 'Too many attempts. Please wait a while and try again.')),
    ...options,
  });
}

// For routes after requireAuth, where the limit follows the account, not the IP.
const createAccountLimiter = (options) =>
  createLimiter({ keyGenerator: (req) => req.user.id, ...options });

// Each AI request can use paid or limited Gemini quota.
const createAiLimiter = () => createAccountLimiter({ windowMs: HOUR, limit: 10 });

// Far above normal use, even for many people behind one address. It stops floods.
export const apiLimiter = createLimiter({ windowMs: 15 * MINUTE, limit: 1500 });

// Slows password guessing. Successful logins do not count.
export const loginLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
});

export const registerLimiter = createLimiter({ windowMs: HOUR, limit: 20 });

export const uploadLimiter = createAccountLimiter({ windowMs: 15 * MINUTE, limit: 30 });

export const analysisLimiter = createAiLimiter();
export const atsReportLimiter = createAiLimiter();
export const jobMatchLimiter = createAiLimiter();
export const skillGapLimiter = createAiLimiter();
export const roadmapLimiter = createAiLimiter();
