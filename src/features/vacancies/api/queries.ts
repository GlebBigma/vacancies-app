import {
  keepPreviousData,
  queryOptions,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'

import { normalizeVacanciesParams, type VacanciesParams } from '../lib/vacancies-params'
import type { VacanciesPage, Vacancy } from './schemas'
import { getCities, getVacancies, getVacancy } from './vacancies-api'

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

export function vacancyQueryOptions(id: number) {
  return queryOptions({
    queryKey: vacancyKeys.detail(id),
    queryFn: ({ signal }) => getVacancy(id, signal),
  })
}

/** Вакансія з будь-якого списку в кеші. Список віддає ті самі поля, що й деталі, разом з повним описом */
function findVacancyInLists(queryClient: QueryClient, id: number): Vacancy | undefined {
  const lists = queryClient.getQueriesData<VacanciesPage>({ queryKey: vacancyKeys.lists() })

  for (const [, page] of lists) {
    const vacancy = page?.items.find((item) => item.id === id)
    if (vacancy) return vacancy
  }

  return undefined
}

/**
 * Копія вакансії з кешу списків. Сторінка показує її, якщо запит деталей упав, а вакансію вже
 * видно зі списку: так само список лишає старі дані, коли падає фонове оновлення
 */
export function useVacancyFromLists(id: number): Vacancy | undefined {
  return findVacancyInLists(useQueryClient(), id)
}

export function useVacancy(id: number) {
  const queryClient = useQueryClient()

  return useQuery({
    ...vacancyQueryOptions(id),
    // Після переходу зі списку вакансію видно одразу, а запит лише оновлює її. placeholderData,
    // а не initialData: дані списку не записуються в кеш деталей і не відкладають запит через staleTime
    placeholderData: () => findVacancyInLists(queryClient, id),
  })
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
