import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // hashed files only; public/assets is unhashed and must not get the immutable header (vercel.json)
  // one stylesheet: the prerendered HTML holds every section, so their CSS can't wait for lazy chunks
  build: { assetsDir: '_app', cssCodeSplit: false },
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  test: { include: ['src/**/*.test.ts'] },
})
