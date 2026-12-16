import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset URLs so `dist/` can be dropped into any static host
  // subfolder (or opened straight from disk) without rewriting paths.
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
  },
})
