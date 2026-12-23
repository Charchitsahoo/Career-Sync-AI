import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import env from './config/env.js';

// Render stops the process after 30 seconds, so finish before that.
const SHUTDOWN_LIMIT_MS = 25_000;

// Render reuses connections. If Node closes them first, visitors see 502 errors.
// See https://render.com/docs/troubleshooting-deploys
const KEEP_ALIVE_MS = 120_000;

const server = app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API listening on port ${env.port} (${env.nodeEnv})`);
  if (!env.geminiApiKey) console.warn('GEMINI_API_KEY is not set: AI features are unavailable');
  connectDatabase();
});
server.keepAliveTimeout = KEEP_ALIVE_MS;
server.headersTimeout = KEEP_ALIVE_MS + 5_000;

// Render sends SIGTERM on every deploy. Requests in progress get to finish.
function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
