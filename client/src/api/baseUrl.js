const LOCAL_API = 'http://localhost:5000/api';

// VITE_API_URL is the server's address, with or without "/api" at the end.
function getBaseUrl() {
  const address = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');
  if (!address) return LOCAL_API;
  return address.endsWith('/api') ? address : `${address}/api`;
}

export default getBaseUrl();
