import { useEffect, useState } from 'react';
import { fetchHealth } from '../api/health.js';

export default function useHealth() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ loading: true, health: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    fetchHealth(controller.signal)
      .then((health) => setState({ loading: false, health, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ loading: false, health: null, error: error.message });
      });

    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setState((current) => ({ ...current, loading: true }));
    setAttempt((current) => current + 1);
  }

  return { ...state, refresh };
}
