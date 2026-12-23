import apiClient from './client.js';

export async function fetchHealth(signal) {
  const { data } = await apiClient.get('/health', { signal });
  return data.data;
}
