import axios from 'axios';
import baseURL from './baseUrl.js';
import { startWatching, stopWatching } from './slowRequests.js';
import { getToken } from './tokenStorage.js';

// A free server can need about a minute to wake up.
const TIMEOUT_MS = 90_000;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;
const GATEWAY_ERRORS = [502, 503, 504];

const apiClient = axios.create({ baseURL, timeout: TIMEOUT_MS });

let onSessionExpired = () => {};

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  // Uploads and AI requests set their own timeout and show their own progress.
  if (config.timeout === TIMEOUT_MS) startWatching(config);
  return config;
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Only GET is safe to repeat. An answer from our own server has a message.
function canRetry({ config, response, code }) {
  if (config?.method !== 'get' || (config.retries ?? 0) >= MAX_RETRIES) return false;
  if (response) return GATEWAY_ERRORS.includes(response.status) && !response.data?.message;
  return code === 'ERR_NETWORK';
}

function getMessage({ response, code }) {
  if (response?.data?.message) return response.data.message;
  if (response) return 'The server is having problems. Please try again in a few minutes.';
  if (code === 'ECONNABORTED') return 'The server took too long to answer. Please try again.';
  return 'Cannot reach the server. Check your internet connection and try again.';
}

// Give every failed request a readable message, whatever went wrong.
apiClient.interceptors.response.use(
  (response) => {
    stopWatching(response.config);
    return response;
  },
  async (error) => {
    stopWatching(error.config);
    if (axios.isCancel(error)) throw error;

    if (canRetry(error)) {
      const retries = (error.config.retries ?? 0) + 1;
      await wait(RETRY_DELAY_MS * retries);
      return apiClient.request({ ...error.config, retries });
    }

    // Only a rejected token ends the session, not a wrong password at login.
    const sentToken = error.config?.headers?.get('Authorization');
    if (error.response?.status === 401 && sentToken) onSessionExpired();

    error.message = getMessage(error);
    error.fieldErrors = error.response?.data?.errors || {};
    throw error;
  },
);

export default apiClient;
