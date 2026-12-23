import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, import.meta.dirname, 'VITE_');

  // Vercel sets VERCEL by itself. Without the address, the live site would look
  // for the server on each visitor's own computer.
  if (process.env.VERCEL && !VITE_API_URL?.startsWith('https://')) {
    throw new Error('Set VITE_API_URL to your server, such as https://example.onrender.com');
  }

  return {
    plugins: [react(), tailwindcss()],
    // The API only allows this origin, so fail instead of moving to another port.
    server: { port: 5173, strictPort: true },
  };
});
