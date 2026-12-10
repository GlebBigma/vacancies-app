import { describe, expect, it } from 'vitest'

import { formatSalary } from './format-salary'

// У результаті нерозривні пробіли, тут вони замінені звичайними, щоб очікування було читабельним
function format(salary: Parameters<typeof formatSalary>[0]) {
  return formatSalary(salary)?.replaceAll('\u00a0', ' ')
}

describe('formatSalary', () => {
  it('formats a range', () => {
    expect(format({ from: 25000, to: 35000 })).toBe('25 000 – 35 000 грн')
  })

  it('formats only the lower bound', () => {
    expect(format({ from: 28000 })).toBe('від 28 000 грн')
  })

  it('formats only the upper bound', () => {
    expect(format({ to: 30000 })).toBe('до 30 000 грн')
  })

  it('shows a single amount when both bounds are equal', () => {
    expect(format({ from: 20000, to: 20000 })).toBe('20 000 грн')
  })

  it('returns null when salary is missing', () => {
    expect(formatSalary(null)).toBeNull()
    expect(formatSalary({})).toBeNull()
  })

  it('keeps the amount and the currency together', () => {
    expect(formatSalary({ from: 28000 })).toBe('від\u00a028\u00a0000\u00a0грн')
  })
})
