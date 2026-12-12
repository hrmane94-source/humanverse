import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// The engine (public/js: hero3d.js, hall.js, content3d.js), the styles (public/css), the vendored three.js r186 and
// every asset (public/assets) are served as they are; Vite bundles only the React shell (src/).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    assetsDir: 'app',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        city: path.resolve(__dirname, 'city.html'),
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    hmr: process.env.DISABLE_HMR !== 'true',
    // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
