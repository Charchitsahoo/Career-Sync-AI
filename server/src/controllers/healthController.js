import { getHealth } from '../services/healthService.js';

// Express 5 forwards rejected promises to the error handler.
export async function healthCheck(req, res) {
  res.json({ success: true, data: await getHealth() });
}
