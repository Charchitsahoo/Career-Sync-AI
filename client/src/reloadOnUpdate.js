const KEY = 'careersync_reloaded_at';
const ONE_MINUTE = 60 * 1000;

// After a new version is deployed, a tab that is still open can ask for page
// files that no longer exist. Reloading once gets the new version.
window.addEventListener('vite:preloadError', (event) => {
  const lastReload = Number(sessionStorage.getItem(KEY));
  if (Date.now() - lastReload < ONE_MINUTE) return; // let ErrorBoundary show it

  event.preventDefault();
  sessionStorage.setItem(KEY, String(Date.now()));
  window.location.reload();
});
