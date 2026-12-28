import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';
export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [tailwind({ content: [new URL('./index.html', import.meta.url).pathname, new URL('./src/**/*.jsx', import.meta.url).pathname] }), autoprefixer()] } },
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
