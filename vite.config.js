import { defineConfig } from 'vite';
export default defineConfig({
  base: '/LG-mobile/',
  build: { outDir: 'dist', sourcemap: false, emptyOutDir: true }
});
