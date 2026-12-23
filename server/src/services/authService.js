import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { createToken, readToken } from './tokenService.js';

const HASH_ROUNDS = 12;
const DUPLICATE_KEY = 11000;

// The hash of a random value nobody knows, made with HASH_ROUNDS. Compared
// against when the email is unknown, so response time does not reveal which
// emails have accounts.
const DUMMY_HASH = '$2b$12$gFOG.2HBWslt/MKfF8CHreGpbxFzPQW/Wp7jx0QzLQ.ec1AMoczA.';

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin === true,
  createdAt: user.createdAt,
});

const createSession = (user) => ({ token: createToken(user.id), user: toPublicUser(user) });

export async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

  try {
    return createSession(await User.create({ name, email, passwordHash }));
  } catch (error) {
    // The unique index decides, so simultaneous sign-ups cannot both succeed.
    if (error.code === DUPLICATE_KEY) {
      const message = 'An account with this email already exists';
      throw new ApiError(409, message, { email: message });
    }
    throw error;
  }
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !matches) throw new ApiError(401, 'Incorrect email or password');
  return createSession(user);
}

export async function updateName(userId, name) {
  const user = await User.findOneAndUpdate(
    { _id: userId },
    { $set: { name } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!user) throw new ApiError(404, 'Account not found');
  return toPublicUser(user);
}

export async function getUserFromToken(token) {
  const userId = readToken(token);
  const user = mongoose.isObjectIdOrHexString(userId) && (await User.findById(userId));

  if (!user) throw new ApiError(401, 'Your session has expired. Please log in again.');
  return toPublicUser(user);
}
