import apiClient from './client.js';

const AI_TIMEOUT_MS = 120_000;
const getSkillGap = ({ data }) => data.data.skillGap;

export async function fetchSkillGaps(signal) {
  const { data } = await apiClient.get('/skill-gaps', { signal });
  return data.data.skillGaps;
}

export const fetchSkillGap = async (id, signal) =>
  getSkillGap(await apiClient.get(`/skill-gaps/${id}`, { signal }));

// target: { resumeId, jobId } or { resumeId, targetRole, experienceLevel }
export const createSkillGap = async (target) =>
  getSkillGap(await apiClient.post('/skill-gaps', target, { timeout: AI_TIMEOUT_MS }));

export const createRoadmap = async (id) =>
  getSkillGap(await apiClient.post(`/skill-gaps/${id}/roadmap`, null, { timeout: AI_TIMEOUT_MS }));

// changes: { status } or { currentLevel }
export const updateSkill = async (id, skillId, changes) =>
  getSkillGap(await apiClient.patch(`/skill-gaps/${id}/skills/${skillId}`, changes));

export const updateTask = async (id, taskId, isDone) =>
  getSkillGap(await apiClient.patch(`/skill-gaps/${id}/tasks/${taskId}`, { isDone }));

export const deleteSkillGap = (id) => apiClient.delete(`/skill-gaps/${id}`);
