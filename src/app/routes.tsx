import type { RouteObject } from 'react-router'

import { NotFoundPage } from '@/pages/not-found/NotFoundPage'
import { VacanciesPage } from '@/pages/vacancies/VacanciesPage'

import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'
import { RouteHydrateFallback } from './RouteHydrateFallback'

// Маршрути окремо від createBrowserRouter, щоб тести могли зібрати з них createMemoryRouter
export const routes: RouteObject[] = [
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
