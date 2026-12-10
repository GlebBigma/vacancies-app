const RELOAD_KEY = 'stale-chunk-reload-at'
const MIN_INTERVAL_MS = 10_000

/**
 * Після деплою старі чанки зникають з хостингу. Вкладка, відкрита до деплою, тоді не завантажить
 * сторінку вакансії, і Vite надішле подію vite:preloadError. Перезавантажуємо сторінку, щоб
 * отримати новий index.html. Позначка часу не дає зациклитись, якщо чанка немає і в новій версії:
 * тоді помилку покаже RouteError
 */
export function reloadOnStaleChunk(reload: () => void = () => window.location.reload()) {
  window.addEventListener('vite:preloadError', () => {
    try {
      const lastReload = Number(sessionStorage.getItem(RELOAD_KEY))
      if (Date.now() - lastReload < MIN_INTERVAL_MS) return
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
    } catch {
      // Без sessionStorage не можемо захиститися від циклу, тож не перезавантажуємо
      return
    }
    reload()
  })
}
