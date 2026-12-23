import { useEffect, useState } from 'react';
import * as api from '../api/resumes.js';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

// Quick feedback only. The server makes the real checks.
function findProblem(file) {
  if (!/\.(pdf|docx)$/i.test(file.name)) return 'Only PDF and DOCX files are supported';
  if (file.size > MAX_FILE_BYTES) return 'The file must be 5 MB or smaller';
  return null;
}

export default function useResumes() {
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState({ status: 'loading', resumes: [], error: null });
  const [activity, setActivity] = useState(null); // { id, label } while working
  const [notice, setNotice] = useState(null); // { tone, message } once finished

  useEffect(() => {
    const controller = new AbortController();

    api
      .fetchResumes(controller.signal)
      .then((resumes) => setList({ status: 'ready', resumes, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setList({ status: 'error', resumes: [], error: error.message });
      });

    return () => controller.abort();
  }, [attempt]);

  async function run(id, label, action, successMessage) {
    setActivity({ id, label });
    setNotice(null);

    try {
      await action();
      setNotice({ tone: 'success', message: successMessage });
      setAttempt((current) => current + 1);
    } catch (error) {
      setNotice({ tone: 'error', message: error.message });
    } finally {
      setActivity(null);
    }
  }

  function send(id, file, request, successMessage) {
    const problem = findProblem(file);
    if (problem) {
      setNotice({ tone: 'error', message: `${file.name}: ${problem}` });
      return;
    }
    const onUploaded = () => setActivity({ id, label: 'Extracting text' });
    run(id, 'Uploading', () => request(onUploaded), successMessage);
  }

  return {
    ...list,
    activity,
    notice,
    upload: (file) =>
      send('new', file, (done) => api.uploadResume(file, done), `${file.name} is ready`),
    replace: (id, file) =>
      send(id, file, (done) => api.replaceResume(id, file, done), `Replaced with ${file.name}`),
    remove: (id, name) => run(id, 'Deleting', () => api.deleteResume(id), `${name} was deleted`),
    retry: () => {
      setList({ status: 'loading', resumes: [], error: null });
      setAttempt((current) => current + 1);
    },
  };
}
