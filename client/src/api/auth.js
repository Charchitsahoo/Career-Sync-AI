import apiClient from './client.js';

export async function registerUser(details) {
  const { data } = await apiClient.post('/auth/register', details);
  return data.data;
}

export async function loginUser(credentials) {
  const { data } = await apiClient.post('/auth/login', credentials);
  return data.data;
}

export async function updateCurrentUser(changes) {
  const { data } = await apiClient.patch('/auth/me', changes);
  return data.data.user;
}

export async function fetchCurrentUser(signal) {
  const { data } = await apiClient.get('/auth/me', { signal });
  return data.data.user;
}
