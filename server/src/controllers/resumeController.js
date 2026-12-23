import * as resumeService from '../services/resumeService.js';

export async function listResumes(req, res) {
  res.json({ success: true, data: { resumes: await resumeService.listResumes(req.user.id) } });
}

export async function getResume(req, res) {
  const resume = await resumeService.getResumeWithText(req.user.id, req.params.id);
  res.json({ success: true, data: { resume } });
}

export async function createResume(req, res) {
  const resume = await resumeService.createResume(req.user.id, req.resumeFile);
  res.status(201).json({ success: true, data: { resume } });
}

export async function replaceResume(req, res) {
  const resume = await resumeService.replaceResume(req.user.id, req.params.id, req.resumeFile);
  res.json({ success: true, data: { resume } });
}

export async function deleteResume(req, res) {
  await resumeService.deleteResume(req.user.id, req.params.id);
  res.status(204).end();
}
