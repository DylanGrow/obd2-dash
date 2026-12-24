import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths allow deployment under a GitHub Pages project URL.
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
