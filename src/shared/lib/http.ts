import type { z } from 'zod'

import { env } from '@/shared/config/env'

// Fetch не має власного таймауту. Без нього завислий запит не стає помилкою,
// і ні повтор, ні стан помилки не спрацьовують. Найдовша відповідь API під час перевірки була 4,4 с.
const REQUEST_TIMEOUT_MS = 10_000

/** Відповідь сервера з кодом 4xx або 5xx. Мережеві помилки fetch кидає сам, як TypeError. */
export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`Запит завершився з кодом ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export type SearchParams = Record<string, string | number | undefined>

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE'
  searchParams?: SearchParams
  signal?: AbortSignal
}

function buildUrl(path: string, searchParams: SearchParams = {}): string {
  const url = new URL(env.apiBaseUrl + path)

  for (const [key, value] of Object.entries(searchParams)) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value))
    }
  }

  return url.toString()
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

async function send(path: string, options: RequestOptions = {}): Promise<Response> {
  const { method = 'GET', searchParams, signal } = options
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)

  const response = await fetch(buildUrl(path, searchParams), {
    method,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new ApiError(response.status, await readBody(response))
  }

  return response
}

/** GET-запит. Якщо відповідь не збіглася зі схемою, кидає ZodError. */
export async function getJson<T>(
  path: string,
  schema: z.ZodType<T>,
  options: Omit<RequestOptions, 'method'> = {},
): Promise<T> {
  const response = await send(path, options)
  return schema.parse(await response.json())
}

/** POST або DELETE, на які API відповідає 204 без тіла. */
export async function sendCommand(path: string, method: 'POST' | 'DELETE'): Promise<void> {
  await send(path, { method })
}

/** Запит не дійшов або не отримав відповіді: fetch кидає TypeError, наш таймаут дає TimeoutError */
export function isNetworkError(error: unknown): boolean {
  // За name, а не instanceof DOMException: у тестах з jsdom це різні класи DOMException
  return error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError')
}

/**
 * Повторюємо мережеві помилки, таймаут, 5xx і 429. Інші 4xx і помилку схеми не повторюємо,
 * бо повтор поверне те саме. AbortError теж ні: це TanStack Query сам скасував запит.
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status >= 500 || error.status === 429
  }

  return isNetworkError(error)
}
