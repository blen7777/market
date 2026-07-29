import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // El navegador no puede consultar las tiendas por CORS: todo pasa por el
    // backend, que en desarrollo vive en otro puerto.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
