import { useEffect, type RefObject } from 'react'
import { NavigationType, useNavigationType } from 'react-router'

import { getVacancyPath, parseVacancyId } from '@/features/vacancies/lib/vacancy-path'

// sessionStorage, а не змінна модуля: id переживає перезавантаження сторінки вакансії,
// і після «Назад» фокус усе одно повернеться на картку
const STORAGE_KEY = 'vacancies:return-focus'

/** Запам'ятовує вакансію, яку відкрили зі списку, щоб після «Назад» поставити фокус на її картку */
export function rememberReturnFocus(vacancyId: number) {
  try {
    sessionStorage.setItem(STORAGE_KEY, String(vacancyId))
  } catch {
    // Сховище буває недоступне, наприклад коли браузер блокує дані сайтів. Тоді фокус
    // просто не повернеться
  }
}

/** Повертає запам'ятований id і забуває його, щоб фокус не стрибнув на картку вдруге */
function takeReturnFocus(): number | undefined {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    return parseVacancyId(value ?? undefined)
  } catch {
    return undefined
  }
}

/**
 * Після «Назад» зі сторінки вакансії ставить фокус на картку, з якої прийшли. Інакше він на body,
 * і перший Tab веде на поле пошуку вгорі, хоча прокрутка відновилась до картки. focus() без
 * preventScroll: якщо прокрутка не відновилась (список вантажився заново), картка сама стане видимою
 */
export function useRestoreReturnFocus(
  listRef: RefObject<HTMLElement | null>,
  isListReady: boolean,
) {
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== NavigationType.Pop || !isListReady) return

    const vacancyId = takeReturnFocus()
    if (vacancyId === undefined) return

    listRef.current?.querySelector<HTMLElement>(`a[href="${getVacancyPath(vacancyId)}"]`)?.focus()
  }, [listRef, navigationType, isListReady])
}
