import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Относительные пути нужны для GitHub Pages: сайт может лежать в подпапке репозитория.
  base: './',
});
