const KEY = 'careersync_token';

export const getToken = () => localStorage.getItem(KEY);
export const saveToken = (token) => localStorage.setItem(KEY, token);
export const clearToken = () => localStorage.removeItem(KEY);

// Calls listener when another tab logs in or out.
export function onTokenChangedElsewhere(listener) {
  const handleStorage = ({ key }) => {
    if (key === KEY || key === null) listener();
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}
