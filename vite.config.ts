import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import prerender from './prerender.plugin';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), prerender()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        // React and the router change rarely. Keeping them in their own file means
        // returning visitors do not download them again each time the site is updated.
        manualChunks: {
          framework: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
