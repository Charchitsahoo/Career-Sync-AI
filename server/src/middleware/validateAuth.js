import ApiError from '../utils/ApiError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after this

// Non-strings become '', which also blocks query objects like {"$ne": null}.
const asString = (value) => (typeof value === 'string' ? value : '');

function assertValid(errors) {
  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'Please check the highlighted fields', errors);
  }
}

export function validateRegister(req, res, next) {
  const name = asString(req.body?.name).trim();
  const email = asString(req.body?.email).trim().toLowerCase();
  const password = asString(req.body?.password);
  const errors = {};

  if (!name) errors.name = 'Enter your name';
  else if (name.length > 80) errors.name = 'Name must be 80 characters or fewer';

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address';

  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  } else if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    errors.password = 'Password is too long';
  }

  assertValid(errors);
  req.body = { name, email, password };
  next();
}

export function validateLogin(req, res, next) {
  const email = asString(req.body?.email).trim().toLowerCase();
  const password = asString(req.body?.password);
  const errors = {};

  if (!email) errors.email = 'Enter your email address';
  if (!password) errors.password = 'Enter your password';

  assertValid(errors);
  req.body = { email, password };
  next();
}
