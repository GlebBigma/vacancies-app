import { LOCALE } from './locale'

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }

const pluralRules = new Intl.PluralRules(LOCALE)

/**
 * Українська має три форми для цілих чисел: one (1, 21), few (2–4, 22) і many (0, 5–20, 25).
 * `other` потрібна для дробових чисел і як запасний варіант.
 */
export function pluralize(count: number, forms: PluralForms): string {
  return forms[pluralRules.select(count)] ?? forms.other
}
