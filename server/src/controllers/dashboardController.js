import * as dashboardService from '../services/dashboardService.js';

export async function getDashboard(req, res) {
  res.json({ success: true, data: await dashboardService.getDashboard(req.user.id) });
}
