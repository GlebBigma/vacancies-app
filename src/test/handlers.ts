import { http, HttpResponse } from 'msw'

import type { Vacancy } from '@/features/vacancies/api/schemas'
import { env } from '@/shared/config/env'

import { cities, createVacancies } from './fixtures'

const PAGE_SIZE = 10
const DIGITS = /^\d+$/

export const api = (path: string) => `${env.apiBaseUrl}${path}`

/** Стан фейкового API. Скидається після кожного тесту в setup.ts. */
export const db = {
  vacancies: createVacancies(),
  reset() {
    this.vacancies = createVacancies()
  },
}

export function notFound() {
  return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
}

export function serverError() {
  return HttpResponse.json({ message: 'Error' }, { status: 500 })
}

/** Відповідь на POST і DELETE /favorites */
export function noContent() {
  return new HttpResponse(null, { status: 204 })
}

/** id приходить з адреси запиту рядком, а з тесту числом */
export function findVacancy(
  id: number | string | readonly string[] | undefined,
): Vacancy | undefined {
  return db.vacancies.find((vacancy) => String(vacancy.id) === String(id))
}

/** Верхня межа зарплати: `to`, а без нього `from`. Так фільтрує справжній API */
function salaryUpperBound(vacancy: Vacancy): number | undefined {
  return vacancy.salary?.to ?? vacancy.salary?.from
}

/** Ті самі перевірки й тексти помилок, що й у справжнього API. Порожнє значення теж помилка */
function validateListParams(searchParams: URLSearchParams): Record<string, string> {
  const errors: Record<string, string> = {}
  const page = searchParams.get('page')
  const city = searchParams.get('city')
  const salaryFrom = searchParams.get('salaryFrom')

  if (page !== null && (!DIGITS.test(page) || Number(page) < 1)) {
    errors.page = 'Невірний номер сторінки'
  }
  if (city !== null && !(DIGITS.test(city) && cities.some(({ id }) => id === Number(city)))) {
    errors.city = 'Невідоме місто'
  }
  if (salaryFrom !== null && !DIGITS.test(salaryFrom)) {
    errors.salaryFrom = 'Вкажіть ціле число'
  }

  return errors
}

// Поведінка відповідає справжньому API, див. docs/api-notes.md
export const handlers = [
  http.get(api('/vacancies'), ({ request }) => {
    const { searchParams } = new URL(request.url)
    const errors = validateListParams(searchParams)

    if (Object.keys(errors).length > 0) {
      return HttpResponse.json({ errors }, { status: 422 })
    }

    const q = searchParams.get('q')
    const city = searchParams.get('city')
    const salaryFrom = searchParams.get('salaryFrom')
    const page = Number(searchParams.get('page') ?? '1')
    let items = db.vacancies

    // Порожній q справжній API розуміє як пошук порожнього рядка і нічого не знаходить
    if (q !== null) {
      const query = q.trim().toLowerCase()
      items = items.filter(
        (vacancy) =>
          query !== '' &&
          (vacancy.title.toLowerCase().includes(query) ||
            vacancy.company.name.toLowerCase().includes(query)),
      )
    }
    if (city !== null) {
      items = items.filter((vacancy) => vacancy.city?.id === Number(city))
    }
    if (salaryFrom !== null) {
      items = items.filter((vacancy) => (salaryUpperBound(vacancy) ?? -1) >= Number(salaryFrom))
    }
    // Інші значення, крім 1, API ігнорує
    if (searchParams.get('remote') === '1') {
      items = items.filter((vacancy) => vacancy.remote)
    }

    const total = items.length

    return HttpResponse.json({
      items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total,
      page,
      pages: Math.ceil(total / PAGE_SIZE),
    })
  }),

  http.get(api('/vacancies/:id'), ({ params }) => {
    const vacancy = findVacancy(params.id)
    return vacancy ? HttpResponse.json(vacancy) : notFound()
  }),

  http.get(api('/cities'), () => HttpResponse.json(cities)),

  http.post(api('/favorites/:id'), ({ params }) => {
    const vacancy = findVacancy(params.id)
    if (!vacancy) return notFound()
    vacancy.isFavorite = true
    return noContent()
  }),

  http.delete(api('/favorites/:id'), ({ params }) => {
    const vacancy = findVacancy(params.id)
    if (!vacancy) return notFound()
    vacancy.isFavorite = false
    return noContent()
  }),
]
