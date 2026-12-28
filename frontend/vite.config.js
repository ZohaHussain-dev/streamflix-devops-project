import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development and preview, /api calls are forwarded to the backend.
// In Docker/Kubernetes, Nginx does the same job (see nginx.conf).
const backend = process.env.BACKEND_URL || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': backend } },
  preview: { port: 8080, proxy: { '/api': backend } },
});
