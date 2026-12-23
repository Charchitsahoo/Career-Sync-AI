import apiClient from './client.js';

const ANALYSIS_TIMEOUT_MS = 120_000;

export async function fetchOverview(resumeId, signal) {
  const { data } = await apiClient.get(`/resumes/${resumeId}/analyses`, { signal });
  return data.data;
}

export async function fetchAnalysis(resumeId, analysisId, signal) {
  const { data } = await apiClient.get(`/resumes/${resumeId}/analyses/${analysisId}`, { signal });
  return data.data.analysis;
}

export async function createAnalysis(resumeId) {
  const { data } = await apiClient.post(`/resumes/${resumeId}/analyses`, null, {
    timeout: ANALYSIS_TIMEOUT_MS,
  });
  return data.data.analysis;
}
