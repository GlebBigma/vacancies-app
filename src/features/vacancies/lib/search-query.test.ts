import { describe, expect, it } from 'vitest'

import { normalizeApostrophes } from './search-query'

describe('normalizeApostrophes', () => {
  it('turns keyboard apostrophes into the typographic one used in the data', () => {
    expect(normalizeApostrophes("здоров'я")).toBe('здоров\u2019я')
    expect(normalizeApostrophes('кур\u02bcєр')).toBe('кур\u2019єр')
  })

  it('keeps the typographic apostrophe and other text as is', () => {
    expect(normalizeApostrophes('здоров\u2019я')).toBe('здоров\u2019я')
    expect(normalizeApostrophes('frontend')).toBe('frontend')
  })
})
