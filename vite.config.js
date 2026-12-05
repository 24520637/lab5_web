import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

const apiProxy = { '/api': process.env.API_ORIGIN ?? 'http://127.0.0.1:4101' };

export default defineConfig({
  plugins: [react(), tailwind()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
});
