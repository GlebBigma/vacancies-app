import { describe, expect, it } from 'vitest'

import { getLogoBackground, getLogoLetter } from './company-logo-fallback'

describe('getLogoBackground', () => {
  it('is stable for the same company', () => {
    expect(getLogoBackground('Студія Піксель')).toBe(getLogoBackground('Студія Піксель'))
  })

  it('returns one of the logo tokens', () => {
    for (const name of ['Фінхаб', 'Зелений Кошик', 'A', '']) {
      expect(getLogoBackground(name)).toMatch(/^bg-logo-[1-6]$/)
    }
  })

  it('spreads companies across colors', () => {
    const names = ['Студія Піксель', 'Зелений Кошик', 'ТехноСвіт Плюс', 'Фінхаб', 'Будмайстер']
    expect(new Set(names.map(getLogoBackground)).size).toBeGreaterThan(1)
  })
})

describe('getLogoLetter', () => {
  it('takes the first letter in upper case', () => {
    expect(getLogoLetter('студія Піксель')).toBe('С')
  })

  it('skips quotes and spaces', () => {
    expect(getLogoLetter(' «Нова Пошта»')).toBe('Н')
  })

  it('falls back to a question mark', () => {
    expect(getLogoLetter('')).toBe('?')
  })
})
