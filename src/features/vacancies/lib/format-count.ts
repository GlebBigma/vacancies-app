import { LOCALE } from '@/shared/lib/locale'
import { pluralize } from '@/shared/lib/plural'

const numberFormat = new Intl.NumberFormat(LOCALE)

export function formatVacanciesFound(total: number): string {
  const noun = pluralize(total, {
    one: 'вакансію',
    few: 'вакансії',
    many: 'вакансій',
    other: 'вакансії',
  })

  return `Знайдено ${numberFormat.format(total)} ${noun}`
}
