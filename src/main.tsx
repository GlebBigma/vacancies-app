import '@fontsource-variable/inter'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Не знайдено елемент #root в index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <h1 className="p-10 text-28 font-semibold">Вакансії</h1>
  </StrictMode>,
)
