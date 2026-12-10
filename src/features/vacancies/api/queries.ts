import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'

import { isNetworkError } from '@/shared/lib/http'
import { useNotify } from '@/shared/lib/notifications'

import { normalizeVacanciesParams, type VacanciesParams } from '../lib/vacancies-params'
import { addFavorite, removeFavorite } from './favorites-api'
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

const favoriteKeys = {
  all: ['favorite'] as const,
  vacancy: (id: number) => [...favoriteKeys.all, id] as const,
}

/**
 * Ставить isFavorite одній вакансії в усіх списках і в деталях. Ендпоінта зі списком збережених
 * немає, тож стан живе лише в цих кешах.
 */
function setFavoriteInCache(queryClient: QueryClient, id: number, isFavorite: boolean) {
  queryClient.setQueriesData<VacanciesPage>({ queryKey: vacancyKeys.lists() }, (page) => {
    // undefined лишає запис як є: сторінки без цієї вакансії не позначаються зміненими
    if (!page?.items.some((item) => item.id === id)) return undefined
    return {
      ...page,
      items: page.items.map((item) => (item.id === id ? { ...item, isFavorite } : item)),
    }
  })

  // Якщо запису деталей немає, створюємо його з копії зі списку. Це потрібно, коли сторінка вакансії
  // показує копію (запит ще йде або впав): інакше кнопка там не перемалювалась би. Побічно запис
  // з'являється і після кліку по сердечку в списку. Шкоди немає: поки мутація триває, він не дає
  // запиту деталей принести старе isFavorite, а потім invalidateQueries позначає його застарілим,
  // тож при відкритті вакансії свіжий запит усе одно піде
  const fromLists = findVacancyInLists(queryClient, id)
  queryClient.setQueryData<Vacancy>(vacancyKeys.detail(id), (vacancy) =>
    vacancy ? { ...vacancy, isFavorite } : fromLists,
  )
}

/**
 * Збереження з оптимістичним оновленням: сердечко змінюється одразу, а якщо запит не вдався,
 * повертається назад, і користувач бачить повідомлення.
 */
export function useToggleFavorite(vacancy: Pick<Vacancy, 'id' | 'title'>) {
  const queryClient = useQueryClient()
  const notify = useNotify()

  return useMutation({
    mutationKey: favoriteKeys.vacancy(vacancy.id),
    // Запити однієї вакансії йдуть по черзі, у порядку кліків, інакше POST і DELETE могли б дійти
    // до сервера навпаки. onMutate при цьому виконується одразу, тож сердечко не чекає черги
    scope: { id: `favorite-${vacancy.id}` },
    mutationFn: (isFavorite: boolean) =>
      isFavorite ? addFavorite(vacancy.id) : removeFavorite(vacancy.id),
    // POST і DELETE ідемпотентні, тож один повтор після мережевого збою безпечний і дає менше відкатів
    retry: (failureCount, error) => failureCount < 1 && isNetworkError(error),
    onMutate: async (isFavorite) => {
      // Запит списку чи деталей, який уже летить, записав би старе isFavorite поверх нового, тож
      // скасовуємо його. Ціна: нова сторінка списку, що саме вантажилась, довантажиться після
      // збереження, коли onSettled оновить дані
      await queryClient.cancelQueries({ queryKey: vacancyKeys.all })
      setFavoriteInCache(queryClient, vacancy.id, isFavorite)
    },
    onError: (_error, isFavorite) => {
      // За цим кліком у черзі є ще кліки цієї вакансії: стан визначить останній, а onSettled звірить
      // його із сервером. Відкат тут затер би сердечко, яке людина вже змінила знову
      if (queryClient.isMutating({ mutationKey: favoriteKeys.vacancy(vacancy.id) }) > 1) return

      // Відкочуємо лише цю вакансію, а не знімок усього кешу: знімок стер би кліки по інших вакансіях,
      // зроблені, поки йшов цей запит
      setFavoriteInCache(queryClient, vacancy.id, !isFavorite)
      notify(
        isFavorite
          ? `Не вдалося зберегти «${vacancy.title}». Спробуйте ще раз.`
          : `Не вдалося прибрати «${vacancy.title}» зі збережених. Спробуйте ще раз.`,
      )
    },
    onSettled: async () => {
      // Звіряємося із сервером, лише коли завершився останній клік: оновлення раніше перезаписало б
      // оптимістичний стан кліків, які ще в черзі
      if (queryClient.isMutating({ mutationKey: favoriteKeys.all }) === 1) {
        await queryClient.invalidateQueries({ queryKey: vacancyKeys.all })
      }
    },
  })
}
