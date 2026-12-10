import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'

import { normalizeVacanciesParams, type VacanciesParams } from '../lib/vacancies-params'
import { getCities, getVacancies } from './vacancies-api'

// Спільний префікс ['vacancies'], бо isFavorite після збереження оновлюємо і в списках, і в деталях
export const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  list: (params: VacanciesParams) =>
    [...vacancyKeys.lists(), normalizeVacanciesParams(params)] as const,
  details: () => [...vacancyKeys.all, 'detail'] as const,
  detail: (id: number) => [...vacancyKeys.details(), id] as const,
}

export function vacanciesQueryOptions(params: VacanciesParams) {
  return queryOptions({
    queryKey: vacancyKeys.list(params),
    queryFn: ({ signal }) => getVacancies(params, signal),
    // Поки вантажиться нова сторінка чи новий пошук, лишаємо попередній список, щоб макет не стрибав
    placeholderData: keepPreviousData,
  })
}

export function useVacancies(params: VacanciesParams) {
  return useQuery(vacanciesQueryOptions(params))
}

export const cityKeys = {
  all: ['cities'] as const,
}

export function citiesQueryOptions() {
  return queryOptions({
    queryKey: cityKeys.all,
    queryFn: ({ signal }) => getCities(signal),
    // Довідник міст за час роботи застосунку не змінюється
    staleTime: Infinity,
  })
}

export function useCities() {
  return useQuery(citiesQueryOptions())
}
