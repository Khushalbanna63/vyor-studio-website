import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages project site lives under /vyor-studio-website/; local dev stays at /
  base: process.env.GITHUB_PAGES ? '/vyor-studio-website/' : '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    // Never ship source maps to production (keeps source code private)
    sourcemap: false,
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        // Split heavy vendor libraries so pages load and cache independently
        manualChunks(id) {
          // three.js (~700 KB) is only downloaded when a 3D demo page is opened
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion')) return 'motion'
          if (id.includes('node_modules/react-router')) return 'router'
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react'
        },
      },
    },
  },
  server: {
    headers: {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
    },
  },
})
