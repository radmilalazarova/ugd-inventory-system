import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
 test: {
    // Vitest конфигурација
    environment: 'jsdom',        // Симулира браузер
    globals: true,               // describe, it, expect без import
    setupFiles: './src/test/setup.js', // Setup пред секој тест
  },
})
