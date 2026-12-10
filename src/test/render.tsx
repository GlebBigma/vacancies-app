import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import { createQueryClient } from '@/app/query-client'
import { createRoutes } from '@/app/routes'

/**
 * Рендерить застосунок з тими самими маршрутами і налаштуваннями QueryClient, що й у продакшені.
 * Відрізняється лише retry: false, щоб тест помилки не чекав повторних спроб.
 */
export function renderApp(path = '/') {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({
    ...queryClient.getDefaultOptions(),
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  })

  const router = createMemoryRouter(createRoutes(), { initialEntries: [path] })
  const user = userEvent.setup()

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )

  return { user, router, queryClient }
}
