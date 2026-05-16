import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The Python backend URL. Override with VITE_API_BASE at build/dev time.
// In dev, requests to /api are proxied to the backend so there are no CORS issues.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE || 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
