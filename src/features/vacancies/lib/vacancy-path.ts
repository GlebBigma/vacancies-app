/** Адреса сторінки вакансії. Одна функція для посилання в картці і для пошуку цього посилання в DOM */
export function getVacancyPath(id: number): string {
  return `/vacancies/${id}`
}
