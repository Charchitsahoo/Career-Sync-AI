import { useEffect, useState } from 'react';
import * as api from '../api/analyses.js';

// initialId: the analysis to show first, such as from a link.
export default function useAnalyses(resumeId, initialId = null) {
  const [attempt, setAttempt] = useState(0);
  const [overview, setOverview] = useState({ status: 'loading', data: null, error: null });
  const [selectedId, setSelectedId] = useState(initialId);
  const [analysis, setAnalysis] = useState({ data: null, error: null });
  const [run, setRun] = useState({ busy: false, error: null, done: false });

  // The resume, its history, and which analysis to show first.
  useEffect(() => {
    const controller = new AbortController();

    api
      .fetchOverview(resumeId, controller.signal)
      .then((data) => {
        setOverview({ status: 'ready', data, error: null });
        setSelectedId((current) => current ?? data.currentAnalysisId ?? data.history[0]?.id ?? null);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setOverview({ status: 'error', data: null, error: error.message });
      });

    return () => controller.abort();
  }, [resumeId, attempt]);

  // The full result of the selected analysis.
  const loadedId = analysis.data?.id;
  useEffect(() => {
    if (!selectedId || selectedId === loadedId) return undefined;
    const controller = new AbortController();

    api
      .fetchAnalysis(resumeId, selectedId, controller.signal)
      .then((data) => setAnalysis({ data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setAnalysis({ data: null, error: error.message });
      });

    return () => controller.abort();
  }, [resumeId, selectedId, loadedId, attempt]);

  async function analyze() {
    setRun({ busy: true, error: null, done: false });
    try {
      const data = await api.createAnalysis(resumeId);
      setAnalysis({ data, error: null });
      setSelectedId(data.id);
      setAttempt((current) => current + 1);
      setRun({ busy: false, error: null, done: true });
    } catch (error) {
      setRun({ busy: false, error: error.message, done: false });
    }
  }

  return {
    ...overview,
    selectedId,
    select: setSelectedId,
    analysis: loadedId === selectedId ? analysis.data : null,
    analysisError: analysis.error,
    run,
    analyze,
    retry: () => {
      setAnalysis({ data: null, error: null });
      setAttempt((current) => current + 1);
    },
  };
}
