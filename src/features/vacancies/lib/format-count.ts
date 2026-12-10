import { formatNumber } from '@/shared/lib/locale'
import { pluralize } from '@/shared/lib/plural'

export function formatVacanciesFound(total: number): string {
  const noun = pluralize(total, {
    one: 'вакансію',
    few: 'вакансії',
    many: 'вакансій',
    other: 'вакансії',
  })

  return `Знайдено ${formatNumber(total)} ${noun}`
}
