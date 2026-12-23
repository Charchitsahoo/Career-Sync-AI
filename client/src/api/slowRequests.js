// Notices when ordinary requests take unusually long, such as when a sleeping
// server is waking up. See SlowNotice.jsx.
const SLOW_AFTER_MS = 5000;

const timers = new Map(); // request config -> timer
const slow = new Set();
const listeners = new Set();

const notify = () => listeners.forEach((listener) => listener());

export function startWatching(config) {
  const timer = setTimeout(() => {
    slow.add(config);
    notify();
  }, SLOW_AFTER_MS);
  timers.set(config, timer);
}

export function stopWatching(config) {
  clearTimeout(timers.get(config));
  timers.delete(config);
  if (slow.delete(config)) notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const hasSlowRequest = () => slow.size > 0;
