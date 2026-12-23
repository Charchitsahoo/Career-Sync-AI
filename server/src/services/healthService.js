import mongoose from 'mongoose';

const PING_TIMEOUT_MS = 2000;

async function getDatabaseStatus() {
  if (mongoose.connection.readyState !== mongoose.ConnectionStates.connected) {
    return mongoose.ConnectionStates[mongoose.connection.readyState];
  }

  try {
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: PING_TIMEOUT_MS });
    return 'connected';
  } catch {
    return 'unreachable';
  }
}

export async function getHealth() {
  return {
    status: 'ok',
    database: await getDatabaseStatus(),
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}
