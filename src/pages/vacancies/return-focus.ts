import { parseVacancyId } from '@/features/vacancies/lib/vacancies-params'

// sessionStorage, а не змінна модуля: id переживає перезавантаження сторінки вакансії,
// і після «Назад» фокус усе одно повернеться на картку
const STORAGE_KEY = 'vacancies:return-focus'

/** Запам'ятовує вакансію, яку відкрили зі списку, щоб після «Назад» поставити фокус на її картку */
export function rememberReturnFocus(vacancyId: number) {
  try {
    sessionStorage.setItem(STORAGE_KEY, String(vacancyId))
  } catch {
    // Сховище буває недоступне, наприклад у приватному режимі. Тоді фокус просто не повернеться
  }
}

/** Повертає запам'ятований id і забуває його, щоб фокус не стрибнув на картку вдруге */
export function takeReturnFocus(): number | undefined {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    return parseVacancyId(value ?? undefined)
  } catch {
    return undefined
  }
}
