import mongoose from 'mongoose';
import env from './env.js';

const RETRY_DELAY_MS = 10_000;
let retryTimer;
let closing = false;

mongoose.connection.on('connected', () =>
  console.log(`MongoDB connected (database: ${mongoose.connection.name})`),
);
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));

// Unique indexes are what stop duplicate accounts, so a problem must be visible.
async function buildIndexes() {
  const results = await Promise.allSettled(
    Object.values(mongoose.models).map((model) => model.init()),
  );
  const failures = results.filter(({ status }) => status === 'rejected');
  for (const { reason } of failures) console.error(`Could not build an index: ${reason.message}`);
  if (failures.length === 0) console.log('Database indexes are ready');
}

// Retries the initial connection. Once connected, the driver reconnects itself.
export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn('MONGODB_URI is not configured: running without a database');
    return;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10, // plenty for one small server, and free clusters limit connections
    });
  } catch (error) {
    if (closing) return;
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error(`Retrying in ${RETRY_DELAY_MS / 1000}s`);
    retryTimer = setTimeout(connectDatabase, RETRY_DELAY_MS);
    return;
  }
  await buildIndexes();
}

export async function disconnectDatabase() {
  closing = true;
  clearTimeout(retryTimer);
  await mongoose.disconnect();
}
