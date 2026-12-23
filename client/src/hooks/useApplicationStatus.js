import { useState } from 'react';
import { updateApplicationStatus } from '../api/applications.js';
import { toDay } from '../components/applications/applicationLabels.js';
import useProgress from './useProgress.js';

// Keeps a list of applications and saves status changes. A change shows at once
// and goes back if saving fails.
export default function useApplicationStatus(initial) {
  const [saved, setSaved] = useState(initial);
  const { pending, error, save } = useProgress((updated) =>
    setSaved((current) => current.map((item) => (item.id === updated.id ? updated : item))),
  );

  return {
    applications: saved.map((item) => ({ ...item, status: pending[item.id] ?? item.status })),
    error,
    move: (id, status) =>
      save(id, status, () => updateApplicationStatus(id, status, toDay(new Date()))),
  };
}
