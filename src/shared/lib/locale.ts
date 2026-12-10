/** Локаль для всіх Intl-форматерів застосунку. */
export const LOCALE = 'uk-UA'

const numberFormat = new Intl.NumberFormat(LOCALE)

/** Число з розрядами через нерозривний пробіл, як їх пише Intl для української: «25 000» */
export function formatNumber(value: number): string {
  return numberFormat.format(value)
}
