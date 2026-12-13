import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/static/frontend/',
  build: {
    outDir: fileURLToPath(new URL('../static/frontend/', import.meta.url)),
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    proxy: {
      '/data': 'http://127.0.0.1:8000',
      '/contact': 'http://127.0.0.1:8000',
      '/media': 'http://127.0.0.1:8000',
      '/resume-preview': 'http://127.0.0.1:8000',
    },
  },
  root: projectRoot,
});