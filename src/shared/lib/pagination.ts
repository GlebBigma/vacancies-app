export const ELLIPSIS = 'ellipsis'

export type PaginationItem = number | typeof ELLIPSIS

// Перша, остання, поточна і два місця між ними: сусідня сторінка або три крапки.
// Коли сторінок більше, пунктів усе одно п'ять, тож ряд не змінює ширину під час переходів
const MAX_ITEMS = 5

/** Номери сторінок для пагінації. Три крапки ніколи не ховають одну сторінку: «1 2 3», а не «1 … 3» */
export function getPaginationItems(current: number, total: number): PaginationItem[] {
  if (total <= MAX_ITEMS) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }
  if (current <= 3) {
    return [1, 2, 3, ELLIPSIS, total]
  }
  if (current >= total - 2) {
    return [1, ELLIPSIS, total - 2, total - 1, total]
  }
  return [1, ELLIPSIS, current, ELLIPSIS, total]
}
