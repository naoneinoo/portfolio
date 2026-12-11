import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative base keeps assets working on GitHub Pages sub-path (/portfolio/).
  base: './',
  plugins: [tailwindcss()],
});
