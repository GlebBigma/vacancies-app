import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'

import { getVacancies, normalizeVacanciesParams, type VacanciesParams } from './vacancies-api'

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
