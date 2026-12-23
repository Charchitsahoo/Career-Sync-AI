import { useEffect, useState } from 'react';
import { fetchResumeText } from '../api/resumes.js';

export default function ResumeText({ id }) {
  const [state, setState] = useState({ text: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    fetchResumeText(id, controller.signal)
      .then((text) => setState({ text, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ text: null, error: error.message });
      });

    return () => controller.abort();
  }, [id]);

  if (state.error) {
    return (
      <p role="alert" className="mt-3 text-sm text-red-700">
        {state.error}
      </p>
    );
  }
  if (state.text === null) {
    return (
      <p role="status" className="mt-3 text-sm text-slate-600">
        Loading text
      </p>
    );
  }
  return (
    <pre
      tabIndex={0}
      className="mt-3 max-h-80 overflow-auto rounded-md bg-slate-100 p-4 font-sans text-sm break-words whitespace-pre-wrap text-slate-800"
    >
      {state.text}
    </pre>
  );
}
