import { useEffect, type RefObject } from 'react'

/**
 * Ставить фокус на елемент, коли ready стає true, але лише якщо фокус загубився: елемент, на якому
 * він був, зник, і тепер фокус на body. Якщо користувач уже сам перейшов кудись Tab-ом, не чіпаємо.
 * Елемент має бути фокусованим, для заголовка це tabIndex={-1}.
 */
export function useFocusWhenLost(ref: RefObject<HTMLElement | null>, ready = true) {
  useEffect(() => {
    const isFocusLost = document.activeElement === null || document.activeElement === document.body
    if (ready && isFocusLost) ref.current?.focus()
  }, [ref, ready])
}
