import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative base keeps assets working on GitHub Pages sub-path (/portfolio/).
  base: './',
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        about: 'about.html',
        projects: 'projects.html',
        skills: 'skills.html',
        journey: 'journey.html',
        workbench: 'workbench.html',
        contact: 'contact.html',
      },
    },
  },
});
