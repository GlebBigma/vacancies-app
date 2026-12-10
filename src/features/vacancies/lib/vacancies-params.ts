import { z } from 'zod'

/** Більші суми API приймає, але не знаходить жодної вакансії */
export const MAX_SALARY_FROM = 1_000_000

// Лише цифри, а не z.coerce: API відповідає 422 на page=1.5, page=+2 і salaryFrom=1e4,
// хоча Number() їх розбирає. z.int() відкидає числа за межами безпечного діапазону
const positiveInt = z.string().regex(/^\d+$/).transform(Number).pipe(z.int().min(1))

/**
 * Параметри пошуку з URL. Кожне поле перевіряється окремо: невалідне значення catch замінює
 * на undefined, ніби параметра немає, а решта фільтрів лишається.
 */
const vacanciesParamsSchema = z.object({
  q: z.string().trim().min(1).optional().catch(undefined),
  city: positiveInt.optional().catch(undefined),
  salaryFrom: positiveInt.pipe(z.int().max(MAX_SALARY_FROM)).optional().catch(undefined),
  // API розуміє лише remote=1, а true чи 0 ігнорує. Тип boolean, а не true, бо форма передає і false
  remote: z
    .literal('1')
    .transform((): boolean => true)
    .optional()
    .catch(undefined),
  page: positiveInt.optional().catch(undefined),
})

export type VacanciesParams = z.output<typeof vacanciesParamsSchema>

const PARAM_KEYS = vacanciesParamsSchema.keyof().options

/**
 * Лишає тільки значення, які змінюють відповідь API: порожній `q=` повертає 0 вакансій замість
 * усіх, `salaryFrom=0` відкидає вакансії без зарплати, а `page=1` дорівнює відсутньому `page`.
 * Результат іде і в URL, і в запит, і в ключ кешу, тож `{}` і `{ page: 1, q: ' ' }` дають одне й те саме.
 */
export function normalizeVacanciesParams(params: VacanciesParams): VacanciesParams {
  const normalized: VacanciesParams = {}
  const q = params.q?.trim()

  if (q) normalized.q = q
  if (params.city !== undefined) normalized.city = params.city
  if (params.salaryFrom !== undefined && params.salaryFrom > 0) {
    normalized.salaryFrom = params.salaryFrom
  }
  if (params.remote) normalized.remote = true
  if (params.page !== undefined && params.page > 1) normalized.page = params.page

  return normalized
}

export function parseVacanciesParams(searchParams: URLSearchParams): VacanciesParams {
  // get() бере перше значення, як і API: з ?page=2&page=3 вийде 2
  const raw = Object.fromEntries(PARAM_KEYS.map((key) => [key, searchParams.get(key) ?? undefined]))

  return normalizeVacanciesParams(vacanciesParamsSchema.parse(raw))
}

/** URL сторінки має той самий формат, що й запит до API, тому результат іде в обидва місця */
export function serializeVacanciesParams(params: VacanciesParams): URLSearchParams {
  const { q, city, salaryFrom, remote, page } = normalizeVacanciesParams(params)
  const searchParams = new URLSearchParams()

  if (q !== undefined) searchParams.set('q', q)
  if (city !== undefined) searchParams.set('city', String(city))
  if (salaryFrom !== undefined) searchParams.set('salaryFrom', String(salaryFrom))
  if (remote) searchParams.set('remote', '1')
  if (page !== undefined) searchParams.set('page', String(page))

  return searchParams
}

/**
 * id вакансії з адреси `/vacancies/:id`. Невалідний id (`abc`, `0`, `1001.5`) дає undefined, і сторінка
 * одразу показує «Вакансію не знайдено»: API на нього все одно відповів би 404.
 */
export function parseVacancyId(value: string | undefined): number | undefined {
  const result = positiveInt.safeParse(value)
  return result.success ? result.data : undefined
}

/** Чи задано хоч один фільтр. Номер сторінки не рахується */
export function hasFilters(params: VacanciesParams): boolean {
  const { q, city, salaryFrom, remote } = normalizeVacanciesParams(params)
  return [q, city, salaryFrom, remote].some((value) => value !== undefined)
}
