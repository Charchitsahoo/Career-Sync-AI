import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import env from './config/env.js';

const server = app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API listening on port ${env.port} (${env.nodeEnv})`);
  connectDatabase();
});

// Render sends SIGTERM on every deploy.
function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
