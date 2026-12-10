import { LOCALE } from '@/shared/lib/locale'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// numeric: 'always', бо з 'auto' Intl пише «позавчора» замість «2 дні тому», як у макеті
const relativeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'always' })
const dayMonthFormat = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' })
const fullDateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** Intl додає до року « р.», у макеті дата без нього: «28 листопада 2026». */
function formatWithoutYearSuffix(format: Intl.DateTimeFormat, date: Date): string {
  return format
    .formatToParts(date)
    .filter((part) => !(part.type === 'literal' && part.value.includes('р.')))
    .map((part) => part.value)
    .join('')
    .trim()
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

/** Різниця в календарних днях. Math.round згладжує дні на 23 і 25 годин при переході на літній час. */
function calendarDaysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY)
}

/**
 * Дата публікації для картки: «щойно», «5 хвилин тому», «2 години тому», «вчора», «3 дні тому».
 * Старіші за тиждень показуємо датою, бо «26 днів тому» читається гірше за «13 листопада».
 */
export function formatRelativeDate(isoDate: string, now: Date = new Date()): string {
  const date = new Date(isoDate)
  const diff = now.getTime() - date.getTime()

  // Сюди ж потрапляють дати з майбутнього, якщо годинник користувача відстає
  if (diff < MINUTE) {
    return 'щойно'
  }

  if (diff < HOUR) {
    return relativeFormat.format(-Math.floor(diff / MINUTE), 'minute')
  }

  if (diff < DAY) {
    return relativeFormat.format(-Math.floor(diff / HOUR), 'hour')
  }

  const days = calendarDaysBetween(date, now)

  if (days <= 1) {
    return 'вчора'
  }

  if (days < 7) {
    return relativeFormat.format(-days, 'day')
  }

  return date.getFullYear() === now.getFullYear()
    ? formatWithoutYearSuffix(dayMonthFormat, date)
    : formatWithoutYearSuffix(fullDateFormat, date)
}

/** «28 листопада 2026» для сторінки вакансії. */
export function formatFullDate(isoDate: string): string {
  return formatWithoutYearSuffix(fullDateFormat, new Date(isoDate))
}
