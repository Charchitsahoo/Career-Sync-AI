import { applicationQuerySchema } from '../schemas/applicationSchema.js';
import * as applicationService from '../services/applicationService.js';

export async function listApplications(req, res) {
  const query = applicationQuerySchema.parse(req.query);
  res.json({ success: true, data: await applicationService.listApplications(req.user.id, query) });
}

export async function getStats(req, res) {
  const stats = await applicationService.getApplicationStats(req.user.id);
  res.json({ success: true, data: { stats } });
}

export async function getApplication(req, res) {
  const application = await applicationService.getApplication(req.user.id, req.params.id);
  res.json({ success: true, data: { application } });
}

export async function createApplication(req, res) {
  const application = await applicationService.createApplication(req.user.id, req.body);
  res.status(201).json({ success: true, data: { application } });
}

export async function trackJob(req, res) {
  const application = await applicationService.trackJob(req.user.id, req.body);
  res.status(201).json({ success: true, data: { application } });
}

export async function updateApplication(req, res) {
  const { id } = req.params;
  const application = await applicationService.updateApplication(req.user.id, id, req.body);
  res.json({ success: true, data: { application } });
}

export async function updateStatus(req, res) {
  const application = await applicationService.updateStatus(req.user.id, req.params.id, req.body);
  res.json({ success: true, data: { application } });
}

export async function deleteApplication(req, res) {
  await applicationService.deleteApplication(req.user.id, req.params.id);
  res.status(204).end();
}
