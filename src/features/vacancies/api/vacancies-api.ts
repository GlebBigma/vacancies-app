import { getJson, type SearchParams } from '@/shared/lib/http'

import { citiesSchema, vacanciesPageSchema, vacancySchema } from './schemas'

export type VacanciesParams = {
  q?: string
  city?: number
  salaryFrom?: number
  remote?: boolean
  page?: number
}

/**
 * Лишає тільки значення, які змінюють відповідь API: порожній `q=` повертає 0 вакансій замість
 * усіх, `salaryFrom=0` відкидає вакансії без зарплати, а `page=1` дорівнює відсутньому `page`.
 * Результат іде і в запит, і в ключ кешу, тож `{}` і `{ page: 1, q: ' ' }` дають один запис.
 * Коректність `city` і `page` тут не перевіряється, це робота схеми параметрів URL.
 */
export function normalizeVacanciesParams(params: VacanciesParams): VacanciesParams {
  const normalized: VacanciesParams = {}
  const q = params.q?.trim()

  if (q) normalized.q = q
  if (params.city !== undefined) normalized.city = params.city
  if (params.salaryFrom !== undefined && params.salaryFrom > 0) {
    normalized.salaryFrom = params.salaryFrom
  }
  if (params.remote) normalized.remote = true
  if (params.page !== undefined && params.page > 1) normalized.page = params.page

  return normalized
}

/** API розуміє `remote` лише як `1`, а `true` ігнорує. */
export function toSearchParams(params: VacanciesParams): SearchParams {
  const { q, city, salaryFrom, remote, page } = normalizeVacanciesParams(params)

  return { q, city, salaryFrom, remote: remote ? 1 : undefined, page }
}

export function getVacancies(params: VacanciesParams, signal?: AbortSignal) {
  return getJson('/vacancies', vacanciesPageSchema, {
    searchParams: toSearchParams(params),
    signal,
  })
}

export function getVacancy(id: number, signal?: AbortSignal) {
  return getJson(`/vacancies/${id}`, vacancySchema, { signal })
}

export function getCities(signal?: AbortSignal) {
  return getJson('/cities', citiesSchema, { signal })
}
