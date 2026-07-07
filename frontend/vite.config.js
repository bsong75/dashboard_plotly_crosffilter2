import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_API_PROXY lets docker-compose point the proxy at the backend service
// name instead of localhost.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY || 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
