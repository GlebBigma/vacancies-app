import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom не реалізує прокрутку, а ScrollRestoration з React Router її викликає
window.scrollTo = () => undefined

// Без globals: true Testing Library не прибирає відрендерені компоненти сама
afterEach(() => {
  cleanup()
})
