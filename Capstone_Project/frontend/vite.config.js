import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api to the Spring Boot API gateway so the browser only talks to the
// Vite origin (5173). This avoids CORS / localhost-vs-127.0.0.1 connection
// failures between frontend and backend during local development.
const proxy = {
  '/api': {
    target: 'http://localhost:4000',
    changeOrigin: true
  }
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true, proxy },
  preview: { port: 5173, host: true, proxy }
});
