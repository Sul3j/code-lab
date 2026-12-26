import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
  worker: { format: 'iife' }, // jeden zwykły skrypt: piaskownica (sandbox.js) nie uruchomi modułu
  build: { chunkSizeWarningLimit: 1200 },
});
