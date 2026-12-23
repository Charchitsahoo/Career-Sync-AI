import apiClient from './client.js';

const getApplication = ({ data }) => data.data.application;

// params: search, status, sort, page, limit
export async function fetchApplications(params, signal) {
  const { data } = await apiClient.get('/applications', { params, signal });
  return data.data;
}

export async function fetchApplicationStats(signal) {
  const { data } = await apiClient.get('/applications/stats', { signal });
  return data.data.stats;
}

export const fetchApplication = async (id, signal) =>
  getApplication(await apiClient.get(`/applications/${id}`, { signal }));

export const createApplication = async (details) =>
  getApplication(await apiClient.post('/applications', details));

export const trackJob = async (jobId) =>
  getApplication(await apiClient.post('/applications/from-job', { jobId }));

export const updateApplication = async (id, details) =>
  getApplication(await apiClient.put(`/applications/${id}`, details));

// appliedOn is used only if the application has no date yet.
export const updateApplicationStatus = async (id, status, appliedOn) =>
  getApplication(await apiClient.patch(`/applications/${id}/status`, { status, appliedOn }));

export const deleteApplication = (id) => apiClient.delete(`/applications/${id}`);
