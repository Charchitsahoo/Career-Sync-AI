import apiClient from './client.js';

const REVIEW_TIMEOUT_MS = 120_000;

// params: search, location, level, type, sort, page, saved, closed, resumeId
export async function fetchJobs(params, signal) {
  const { data } = await apiClient.get('/jobs', { params, signal });
  return data.data;
}

export async function fetchJob(id, resumeId, signal) {
  const { data } = await apiClient.get(`/jobs/${id}`, { params: { resumeId }, signal });
  return data.data;
}

export async function reviewMatch(id, resumeId) {
  const { data } = await apiClient.post(
    `/jobs/${id}/match`,
    { resumeId },
    { timeout: REVIEW_TIMEOUT_MS },
  );
  return data.data.match;
}

export const saveJob = (id) => apiClient.put(`/jobs/${id}/save`);
export const unsaveJob = (id) => apiClient.delete(`/jobs/${id}/save`);

export const createJob = (job) => apiClient.post('/jobs', job);
export const updateJob = (id, job) => apiClient.put(`/jobs/${id}`, job);
export const deleteJob = (id) => apiClient.delete(`/jobs/${id}`);
