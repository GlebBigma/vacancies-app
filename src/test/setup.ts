import '@testing-library/jest-dom/vitest'

import { cleanup, configure } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect } from 'vitest'

import { db } from './handlers'
import { server } from './server'

// findBy* і waitFor за замовчуванням чекають 1 с. На завантаженій машині чи в CI перший рендер
// лінивого маршруту разом із запитом інколи не встигав, і тест падав без реальної помилки
configure({ asyncUtilTimeout: 3000 })

// jsdom не реалізує прокрутку, а ScrollRestoration з React Router її викликає
window.scrollTo = () => undefined

// Стратегія 'error' лише пише в консоль і обриває fetch, а тест, що чекає стан помилки,
// при цьому проходить. Тому збираємо такі запити і валимо тест явно в afterEach
const unhandledRequests: string[] = []

beforeAll(() => {
  server.events.on('request:unhandled', ({ request }) => {
    unhandledRequests.push(`${request.method} ${request.url}`)
  })
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  // Без globals: true Testing Library не прибирає відрендерені компоненти сама
  cleanup()
  server.resetHandlers()
  db.reset()
  // jsdom зберігає sessionStorage між тестами одного файлу
  sessionStorage.clear()
  expect(unhandledRequests.splice(0), 'запити без обробника MSW').toEqual([])
})

afterAll(() => {
  server.close()
})
