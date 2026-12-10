import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Аліас @/ з paths у tsconfig.app.json
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    env: {
      // Тести не ходять у справжній API, запити на цю адресу перехоплює MSW
      VITE_API_BASE_URL: 'https://api.test',
      // Календарні дні («вчора») залежать від часового поясу, тож фіксуємо його для CI і локальних машин
      TZ: 'Europe/Kyiv',
    },
  },
})
