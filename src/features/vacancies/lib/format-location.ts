import type { Vacancy } from '../api/schemas'

/** «Київ · Віддалено», «Віддалено», «Львів» або null, якщо немає ні міста, ні віддаленої роботи. */
export function formatLocation(city: Vacancy['city'], remote: boolean): string | null {
  const parts = [city?.name, remote ? 'Віддалено' : undefined].filter((part) => part !== undefined)

  return parts.length > 0 ? parts.join(' · ') : null
}
