import { sendCommand } from '@/shared/lib/http'

export function addFavorite(id: number) {
  return sendCommand(`/favorites/${id}`, 'POST')
}

export function removeFavorite(id: number) {
  return sendCommand(`/favorites/${id}`, 'DELETE')
}
