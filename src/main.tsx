import '@fontsource-variable/inter'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@/app/App'
import { reloadOnStaleChunk } from '@/app/reload-on-stale-chunk'

reloadOnStaleChunk()

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Не знайдено елемент #root в index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
