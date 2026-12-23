import apiClient from './client.js';

const UPLOAD_TIMEOUT_MS = 120_000;

function sendFile(method, url, file, onUploaded) {
  const body = new FormData();
  body.append('resume', file);

  return apiClient.request({
    method,
    url,
    data: body,
    timeout: UPLOAD_TIMEOUT_MS,
    onUploadProgress: ({ progress }) => {
      if (progress === 1) onUploaded();
    },
  });
}

export async function fetchResumes(signal) {
  const { data } = await apiClient.get('/resumes', { signal });
  return data.data.resumes;
}

export async function fetchResumeText(id, signal) {
  const { data } = await apiClient.get(`/resumes/${id}`, { signal });
  return data.data.resume.text;
}

export const uploadResume = (file, onUploaded) => sendFile('post', '/resumes', file, onUploaded);

export const replaceResume = (id, file, onUploaded) =>
  sendFile('put', `/resumes/${id}`, file, onUploaded);

export const deleteResume = (id) => apiClient.delete(`/resumes/${id}`);
