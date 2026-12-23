import apiClient from './client.js';

const REPORT_TIMEOUT_MS = 120_000;

export async function fetchReports(signal) {
  const { data } = await apiClient.get('/ats-reports', { signal });
  return data.data.reports;
}

export async function fetchReport(id, signal) {
  const { data } = await apiClient.get(`/ats-reports/${id}`, { signal });
  return data.data.report;
}

export async function createReport(details) {
  const { data } = await apiClient.post('/ats-reports', details, { timeout: REPORT_TIMEOUT_MS });
  return data.data.report;
}

export const deleteReport = (id) => apiClient.delete(`/ats-reports/${id}`);
