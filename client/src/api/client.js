import axios from 'axios';
import { getToken } from './tokenStorage.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15_000,
});

let onSessionExpired = () => {};

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

// Give every failed request a readable message, whatever went wrong.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);

    // Only a rejected token ends the session, not a wrong password at login.
    const sentToken = error.config?.headers?.get('Authorization');
    if (error.response?.status === 401 && sentToken) onSessionExpired();

    error.message =
      error.response?.data?.message ||
      (error.response ? error.message : 'Cannot reach the server. Is the backend running?');
    error.fieldErrors = error.response?.data?.errors || {};
    return Promise.reject(error);
  },
);

export default apiClient;
