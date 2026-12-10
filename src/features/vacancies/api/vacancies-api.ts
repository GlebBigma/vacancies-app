import { getJson } from '@/shared/lib/http'

import { serializeVacanciesParams, type VacanciesParams } from '../lib/vacancies-params'
import { citiesSchema, vacanciesPageSchema, vacancySchema } from './schemas'

export function getVacancies(params: VacanciesParams, signal?: AbortSignal) {
  return getJson('/vacancies', vacanciesPageSchema, {
    searchParams: Object.fromEntries(serializeVacanciesParams(params)),
    signal,
  })
}

export function getVacancy(id: number, signal?: AbortSignal) {
  return getJson(`/vacancies/${id}`, vacancySchema, { signal })
}

export function getCities(signal?: AbortSignal) {
  return getJson('/cities', citiesSchema, { signal })
}
