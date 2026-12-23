import { useEffect, useState } from 'react';

// Runs load(signal) on mount and on reload. `load` must be a stable function.
export default function useLoad(load) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    load(controller.signal)
      .then((data) => setState({ status: 'ready', data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', data: null, error: error.message });
      });

    return () => controller.abort();
  }, [load, attempt]);

  function reload() {
    // Data already on the page stays until the new data arrives.
    setState((current) =>
      current.data ? current : { status: 'loading', data: null, error: null },
    );
    setAttempt((current) => current + 1);
  }

  return { ...state, reload };
}
