import { useRef, useState } from 'react';

// Saves progress changes one at a time, in order. A change shows at once
// through `pending`, and goes back if saving fails.
export default function useProgress(onSaved) {
  const queue = useRef(Promise.resolve());
  const [pending, setPending] = useState({});
  const [error, setError] = useState(null);

  function save(key, value, request) {
    setError(null);
    setPending((current) => ({ ...current, [key]: value }));

    queue.current = queue.current
      .then(request)
      .then(onSaved)
      .catch((saveError) => setError(`Your last change was not saved. ${saveError.message}`))
      .finally(() =>
        setPending((current) => {
          // A newer change to the same control is still waiting.
          if (current[key] !== value) return current;
          const { [key]: finished, ...rest } = current;
          return rest;
        }),
      );
  }

  return { pending, error, save };
}
