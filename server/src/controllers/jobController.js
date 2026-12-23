import * as jobMatchService from '../services/jobMatchService.js';
import * as jobService from '../services/jobService.js';
import { jobQuerySchema } from '../schemas/jobSchema.js';
import ApiError from '../utils/ApiError.js';

export async function listJobs(req, res) {
  const query = jobQuerySchema.parse(req.query);
  res.json({ success: true, data: await jobMatchService.listJobs(req.user, query) });
}

export async function getJob(req, res) {
  const { resumeId } = jobQuerySchema.parse(req.query);
  const data = await jobMatchService.getJobWithMatch(req.user.id, req.params.id, resumeId);
  res.json({ success: true, data });
}

export async function reviewMatch(req, res) {
  const resumeId = req.body?.resumeId;
  if (typeof resumeId !== 'string' || !resumeId) throw new ApiError(400, 'Choose a resume');

  const { match, created } = await jobMatchService.reviewMatch(req.user.id, req.params.id, resumeId);
  res.status(created ? 201 : 200).json({ success: true, data: { match } });
}

export async function saveJob(req, res) {
  await jobService.saveJob(req.user.id, req.params.id);
  res.status(204).end();
}

export async function unsaveJob(req, res) {
  await jobService.unsaveJob(req.user.id, req.params.id);
  res.status(204).end();
}

export async function createJob(req, res) {
  res.status(201).json({ success: true, data: { job: await jobService.createJob(req.body) } });
}

export async function updateJob(req, res) {
  const job = await jobService.updateJob(req.params.id, req.body);
  res.json({ success: true, data: { job } });
}

export async function deleteJob(req, res) {
  await jobService.deleteJob(req.params.id);
  res.status(204).end();
}
