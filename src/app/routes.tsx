import type { RouteObject } from 'react-router'

import { NotFoundPage } from '@/pages/not-found/NotFoundPage'
import { VacanciesPage } from '@/pages/vacancies/VacanciesPage'

import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'
import { RouteHydrateFallback } from './RouteHydrateFallback'

/**
 * Маршрути окремо від createBrowserRouter, щоб тести збирали з них createMemoryRouter.
 * Функція, а не константа: після завантаження лінивого маршруту React Router змінює його об'єкт
 * lazy на місці, і другий роутер з тим самим масивом уже не знайшов би сторінку вакансії.
 */
export function createRoutes(): RouteObject[] {
  return [
    {
      Component: RootLayout,
      ErrorBoundary: RouteError,
      HydrateFallback: RouteHydrateFallback,
      children: [
        { index: true, Component: VacanciesPage },
        {
          path: 'vacancies/:id',
          lazy: {
            Component: async () => (await import('@/pages/vacancy/VacancyPage')).VacancyPage,
          },
        },
        { path: '*', Component: NotFoundPage },
      ],
    },
  ]
}
