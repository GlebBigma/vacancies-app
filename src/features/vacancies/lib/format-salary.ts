import { LOCALE } from '@/shared/lib/locale'

import type { Vacancy } from '../api/schemas'

const NBSP = '\u00a0'
const numberFormat = new Intl.NumberFormat(LOCALE)

function amount(value: number): string {
  return numberFormat.format(value)
}

/**
 * «25 000 – 35 000 грн», «від 28 000 грн», «до 30 000 грн» або null, якщо зарплату не вказано.
 * Нерозривні пробіли не дають відірвати число від «від» і «грн». Після тире пробіл звичайний,
 * щоб на вузькому екрані діапазон міг перенестися.
 */
export function formatSalary(salary: Vacancy['salary']): string | null {
  const from = salary?.from
  const to = salary?.to

  if (from !== undefined && to !== undefined) {
    return from === to
      ? `${amount(from)}${NBSP}грн`
      : `${amount(from)}${NBSP}– ${amount(to)}${NBSP}грн`
  }

  if (from !== undefined) {
    return `від${NBSP}${amount(from)}${NBSP}грн`
  }

  if (to !== undefined) {
    return `до${NBSP}${amount(to)}${NBSP}грн`
  }

  return null
}
