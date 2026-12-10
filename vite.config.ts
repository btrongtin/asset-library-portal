import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The mock backend has no CORS, so the browser always talks to this origin and Vite forwards
// /api and /img to it (NGINX does the same in Docker). API_URL points at the backend.
const API_URL = process.env.API_URL ?? 'http://localhost:8000'
const proxy = {
  '/api': { target: API_URL, changeOrigin: true },
  '/img': { target: API_URL, changeOrigin: true },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: { proxy },
  preview: { proxy },
})
