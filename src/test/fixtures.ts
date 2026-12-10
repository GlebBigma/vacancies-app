import type { City, Vacancy } from '@/features/vacancies/api/schemas'

const kyiv: City = { id: 1, name: 'Київ' }
const lviv: City = { id: 2, name: 'Львів' }
const kharkiv: City = { id: 3, name: 'Харків' }

export const cities: City[] = [kyiv, lviv, kharkiv]

export function createVacancy(overrides: Partial<Vacancy> & Pick<Vacancy, 'id'>): Vacancy {
  return {
    title: 'Frontend-розробник',
    company: { name: 'Студія Піксель', logo: null },
    city: kyiv,
    salary: { from: 25000, to: 35000 },
    remote: false,
    tags: ['React', 'TypeScript'],
    description: 'Шукаємо розробника в команду.\nНаставник на перші три місяці.',
    publishedAt: '2026-12-09T10:00:00.000Z',
    isHot: false,
    isClosed: false,
    isFavorite: false,
    ...overrides,
  }
}

/** Набір, що покриває варіанти картки: гаряча, закрита, без зарплати, без міста, з логотипом. */
export function createVacancies(): Vacancy[] {
  return [
    createVacancy({
      id: 1001,
      title: 'Frontend-розробник (Junior)',
      remote: true,
      isHot: true,
      tags: ['HTML', 'CSS', 'JavaScript'],
    }),
    createVacancy({
      id: 1002,
      title: 'Продавець-консультант',
      company: { name: 'Зелений Кошик', logo: 'https://api.test/img/logo.svg' },
      city: lviv,
      salary: { from: 18000 },
      publishedAt: '2026-12-08T10:00:00.000Z',
    }),
    createVacancy({
      id: 1003,
      title: 'Бухгалтер',
      company: { name: 'Фінхаб', logo: null },
      salary: null,
      remote: true,
      publishedAt: '2026-12-07T10:00:00.000Z',
    }),
    createVacancy({
      id: 1004,
      title: 'Адміністратор готелю',
      company: { name: 'Готель Карпатські Зорі', logo: null },
      city: kharkiv,
      salary: { to: 19000 },
      isClosed: true,
      publishedAt: '2026-12-06T10:00:00.000Z',
    }),
    createVacancy({
      id: 1005,
      title: 'Копірайтер',
      company: { name: 'Студія Піксель', logo: null },
      city: null,
      remote: true,
      publishedAt: '2026-11-20T10:00:00.000Z',
    }),
  ]
}

/** Однакові вакансії з номером у назві, щоб вистачило на кілька сторінок. */
export function createNumberedVacancies(count: number): Vacancy[] {
  return Array.from({ length: count }, (_, index) =>
    createVacancy({ id: 2001 + index, title: `Вакансія ${index + 1}` }),
  )
}
