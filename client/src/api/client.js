import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15_000,
});

// Give every failed request a readable message, whatever went wrong.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isCancel(error)) {
      error.message =
        error.response?.data?.message ||
        (error.response ? error.message : 'Cannot reach the server. Is the backend running?');
    }
    return Promise.reject(error);
  },
);

export default apiClient;
