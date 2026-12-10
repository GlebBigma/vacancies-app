import { z } from 'zod'

import { LOCALE } from '@/shared/lib/locale'

import { MAX_SALARY_FROM, normalizeVacanciesParams, type VacanciesParams } from './vacancies-params'

const maxSalaryText = new Intl.NumberFormat(LOCALE).format(MAX_SALARY_FROM)

/**
 * Поля форми зберігають рядки, як їх ввів користувач. Схема перевіряє їх і перетворює
 * на параметри пошуку, тож форма віддає вже готовий для URL об'єкт.
 */
export const filtersFormSchema = z
  .object({
    q: z.string(),
    city: z.string(),
    salaryFrom: z
      .string()
      // Суму часто пишуть з пробілами між розрядами: «25 000». \s покриває і нерозривний пробіл
      .transform((value) => value.replace(/\s/g, ''))
      .pipe(
        z
          .string()
          // abort: без нього refine теж спрацював би на «abc» і додав другу помилку
          .regex(/^\d*$/, { error: 'Вкажіть суму цифрами', abort: true })
          .refine((value) => Number(value) <= MAX_SALARY_FROM, `Не більше ${maxSalaryText} грн`),
      ),
    remote: z.boolean(),
  })
  .transform(({ q, city, salaryFrom, remote }): VacanciesParams =>
    normalizeVacanciesParams({
      q,
      city: city === '' ? undefined : Number(city),
      salaryFrom: salaryFrom === '' ? undefined : Number(salaryFrom),
      remote,
    }),
  )

export type FiltersFormValues = z.input<typeof filtersFormSchema>

export function toFiltersFormValues(params: VacanciesParams): FiltersFormValues {
  return {
    q: params.q ?? '',
    city: params.city === undefined ? '' : String(params.city),
    salaryFrom: params.salaryFrom === undefined ? '' : String(params.salaryFrom),
    remote: params.remote ?? false,
  }
}
