import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { isNetworkError } from '@/shared/lib/http'
import { useNotify } from '@/shared/lib/notifications'

import { addFavorite, removeFavorite } from './favorites-api'
import { findVacancyInLists, vacancyKeys } from './queries'
import type { VacanciesPage, Vacancy } from './schemas'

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

  // Запису деталей немає, коли сторінка вакансії показує копію зі списку (запит ще йде або впав).
  // Створюємо його з копії, інакше кнопка там не перемалювалась би. Після кліку в списку такий запис
  // теж з'являється, але onSettled позначає його застарілим, і при відкритті вакансії запит усе одно піде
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
    // Повторний POST чи DELETE теж повертає 204, тож один повтор після мережевого збою безпечний
    // і дає менше відкатів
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
