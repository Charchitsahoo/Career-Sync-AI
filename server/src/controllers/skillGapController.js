import * as skillGapService from '../services/skillGapService.js';

export async function listSkillGaps(req, res) {
  const skillGaps = await skillGapService.listSkillGaps(req.user.id);
  res.json({ success: true, data: { skillGaps } });
}

export async function getSkillGap(req, res) {
  const skillGap = await skillGapService.getSkillGap(req.user.id, req.params.id);
  res.json({ success: true, data: { skillGap } });
}

export async function createSkillGap(req, res) {
  const { skillGap, created } = await skillGapService.createSkillGap(req.user.id, req.body);
  res.status(created ? 201 : 200).json({ success: true, data: { skillGap } });
}

export async function deleteSkillGap(req, res) {
  await skillGapService.deleteSkillGap(req.user.id, req.params.id);
  res.status(204).end();
}

export async function createRoadmap(req, res) {
  const { skillGap, created } = await skillGapService.createRoadmap(req.user.id, req.params.id);
  res.status(created ? 201 : 200).json({ success: true, data: { skillGap } });
}

export async function updateSkill(req, res) {
  const { id, skillId } = req.params;
  const skillGap = await skillGapService.updateSkill(req.user.id, id, skillId, req.body);
  res.json({ success: true, data: { skillGap } });
}

export async function updateTask(req, res) {
  const { id, taskId } = req.params;
  const skillGap = await skillGapService.updateTask(req.user.id, id, taskId, req.body);
  res.json({ success: true, data: { skillGap } });
}
