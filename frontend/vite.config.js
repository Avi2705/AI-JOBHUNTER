import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    // NO vite-plugin-pwa — PWA is intentionally disabled
  ],

  build: {
    // Manual chunk splitting to reduce initial bundle size
    rollupOptions: {
      output: {
        manualChunks: {
          // React core — loaded once, cached forever
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          // State management
          "vendor-state": ["@reduxjs/toolkit", "react-redux"],
          // UI libraries
          "vendor-ui":    ["@headlessui/react", "@heroicons/react"],
          // Heavy editor — only loaded on job posting page
          "vendor-editor": ["@uiw/react-md-editor", "@uiw/react-markdown-preview"],
        },
      },
    },
    // Warn when a chunk exceeds 500KB
    chunkSizeWarningLimit: 500,
    // Minify with esbuild (default, fast)
    minify: "esbuild",
    // Generate sourcemaps for production debugging (optional — remove if unwanted)
    sourcemap: false,
    // Target modern browsers — smaller output
    target: "es2020",
  },

  // Path aliases
  resolve: {
    alias: {
      "@": "/src",
    },
  },

  // Dev server
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8500',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:8500',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
