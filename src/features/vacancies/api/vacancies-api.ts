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
 * Порожні значення не надсилаються: `q=` повертає 0 вакансій замість усіх, а `city=` і
 * `salaryFrom=` дають 422. `salaryFrom=0` відкидає вакансії без зарплати, тому 0 вважаємо
 * відсутнім фільтром. `city` і `page` передаються як є, їх має перевірити схема параметрів URL.
 */
export function toSearchParams(params: VacanciesParams): SearchParams {
  const q = params.q?.trim()

  return {
    q: q || undefined,
    city: params.city,
    salaryFrom: params.salaryFrom && params.salaryFrom > 0 ? params.salaryFrom : undefined,
    remote: params.remote ? 1 : undefined,
    page: params.page,
  }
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
