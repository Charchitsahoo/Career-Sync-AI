import { useSyncExternalStore } from 'react';
import { hasSlowRequest, subscribe } from '../api/slowRequests.js';

// Explains a long wait, so nobody thinks the page is broken.
export default function SlowNotice() {
  const isSlow = useSyncExternalStore(subscribe, hasSlowRequest);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 px-4">
      {isSlow && (
        <p className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-lg">
          The server is waking up. The first visit after a quiet period can take about a minute.
        </p>
      )}
    </div>
  );
}
