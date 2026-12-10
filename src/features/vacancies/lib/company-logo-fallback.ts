import { LOCALE } from '@/shared/lib/locale'

// Повні назви класів, а не `bg-logo-${n}`: Tailwind знаходить класи статично в коді
const LOGO_BACKGROUNDS = [
  'bg-logo-1',
  'bg-logo-2',
  'bg-logo-3',
  'bg-logo-4',
  'bg-logo-5',
  'bg-logo-6',
] as const

/**
 * Колір залежить від назви компанії, а не від id вакансії: у тієї самої компанії він однаковий
 * у всіх вакансіях і не змінюється між завантаженнями.
 */
export function getLogoBackground(companyName: string): string {
  let hash = 0

  for (const char of companyName) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  }

  return LOGO_BACKGROUNDS[hash % LOGO_BACKGROUNDS.length] ?? LOGO_BACKGROUNDS[0]
}

/** Перша літера або цифра назви, щоб лапка чи пробіл на початку не стали логотипом. */
export function getLogoLetter(companyName: string): string {
  return companyName.match(/[\p{L}\p{N}]/u)?.[0]?.toLocaleUpperCase(LOCALE) ?? '?'
}
