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
    // Тести не ходять у справжній API, запити на цю адресу перехоплює MSW
    env: { VITE_API_BASE_URL: 'https://api.test' },
    // TODO: прибрати разом з першими тестами
    passWithNoTests: true,
  },
})
