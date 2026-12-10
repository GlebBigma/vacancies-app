import { getJson } from '@/shared/lib/http'

import { normalizeApostrophes } from '../lib/search-query'
import { serializeVacanciesParams, type VacanciesParams } from '../lib/vacancies-params'
import { citiesSchema, vacanciesPageSchema, vacancySchema } from './schemas'

export function getVacancies(params: VacanciesParams, signal?: AbortSignal) {
  const searchParams = serializeVacanciesParams(params)
  // Апостроф міняємо лише в запиті до API: в адресі сторінки лишається те, що ввела людина
  const q = searchParams.get('q')
  if (q) searchParams.set('q', normalizeApostrophes(q))

  return getJson('/vacancies', vacanciesPageSchema, {
    searchParams: Object.fromEntries(searchParams),
    signal,
  })
}

export function getVacancy(id: number, signal?: AbortSignal) {
  return getJson(`/vacancies/${id}`, vacancySchema, { signal })
}

export function getCities(signal?: AbortSignal) {
  return getJson('/cities', citiesSchema, { signal })
}
