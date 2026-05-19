import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // ✅ Bundle analyzer: generates stats.html after build
    // Satisfies Core Requirement #8 (bundle analysis report)
    visualizer({
      filename: 'stats.html',
      open: false,
      gzipSize: true,
      brotliSize: true,
      template: 'treemap',
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        // ✅ Manual code splitting: separate vendor chunks
        // This ensures multiple JS files in the build output (Core Requirement #7)
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom')) return 'react-dom';
            if (id.includes('react')) return 'react-vendor';
            if (id.includes('@tanstack')) return 'virtual';
            if (id.includes('lodash')) return 'lodash';
            return 'vendor';
          }
        },
      },
    },
    // Generate source maps for analysis
    sourcemap: false,
  },
});
