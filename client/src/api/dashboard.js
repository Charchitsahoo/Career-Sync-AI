import apiClient from './client.js';

export async function fetchDashboard(signal) {
  const { data } = await apiClient.get('/dashboard', { signal });
  return data.data;
}
