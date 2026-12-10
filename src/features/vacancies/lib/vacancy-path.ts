import { positiveInt } from './vacancies-params'

/** Адреса сторінки вакансії. Одна функція для посилання в картці і для пошуку цього посилання в DOM */
export function getVacancyPath(id: number): string {
  return `/vacancies/${id}`
}

/**
 * id вакансії з адреси `/vacancies/:id`. Невалідний id (`abc`, `0`, `1001.5`) дає undefined, і сторінка
 * одразу показує «Вакансію не знайдено»: API на нього все одно відповів би 404.
 */
export function parseVacancyId(value: string | undefined): number | undefined {
  const result = positiveInt.safeParse(value)
  return result.success ? result.data : undefined
}
