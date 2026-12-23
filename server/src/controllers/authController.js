import * as authService from '../services/authService.js';

export async function register(req, res) {
  res.status(201).json({ success: true, data: await authService.register(req.body) });
}

export async function login(req, res) {
  res.json({ success: true, data: await authService.login(req.body) });
}

export function getCurrentUser(req, res) {
  res.json({ success: true, data: { user: req.user } });
}
