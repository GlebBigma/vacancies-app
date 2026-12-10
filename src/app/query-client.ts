import { QueryClient } from '@tanstack/react-query'

import { isRetryableError } from '@/shared/lib/http'

const MAX_RETRIES = 2

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Повернення зі сторінки вакансії до списку протягом 30 с не робить нового запиту
        staleTime: 30_000,
        retry: (failureCount, error) => failureCount < MAX_RETRIES && isRetryableError(error),
      },
    },
  })
}
