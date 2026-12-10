import { describe, expect, it } from 'vitest'

import { formatVacanciesFound } from './format-count'

describe('formatVacanciesFound', () => {
  it.each([
    [1, 'Знайдено 1 вакансію'],
    [3, 'Знайдено 3 вакансії'],
    [40, 'Знайдено 40 вакансій'],
    [0, 'Знайдено 0 вакансій'],
  ])('%i', (total, expected) => {
    expect(formatVacanciesFound(total)).toBe(expected)
  })

  it('groups thousands', () => {
    expect(formatVacanciesFound(1240)).toBe('Знайдено 1\u00a0240 вакансій')
  })
})
