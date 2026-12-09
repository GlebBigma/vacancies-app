import { sendCommand } from '@/shared/lib/http'

// Обидва запити ідемпотентні: повторне збереження чи видалення теж повертає 204

export function addFavorite(id: number) {
  return sendCommand(`/favorites/${id}`, 'POST')
}

export function removeFavorite(id: number) {
  return sendCommand(`/favorites/${id}`, 'DELETE')
}
