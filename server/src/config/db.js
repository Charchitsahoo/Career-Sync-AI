import mongoose from 'mongoose';
import env from './env.js';

const RETRY_DELAY_MS = 10_000;
let retryTimer;
let closing = false;

mongoose.connection.on('connected', () => console.log('MongoDB connected'));
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));

// Retries the initial connection. Once connected, the driver reconnects itself.
export async function connectDatabase() {
  if (!env.mongoUri || env.mongoUri.includes('<')) {
    console.warn('MONGODB_URI is not configured: running without a database');
    return;
  }

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
  } catch (error) {
    if (closing) return;
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error(`Retrying in ${RETRY_DELAY_MS / 1000}s`);
    retryTimer = setTimeout(connectDatabase, RETRY_DELAY_MS);
  }
}

export async function disconnectDatabase() {
  closing = true;
  clearTimeout(retryTimer);
  await mongoose.disconnect();
}
