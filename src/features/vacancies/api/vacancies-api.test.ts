import { describe, expect, it } from 'vitest'

import { normalizeVacanciesParams, toSearchParams } from './vacancies-api'

describe('normalizeVacanciesParams', () => {
  it('drops values that do not change the API response', () => {
    expect(normalizeVacanciesParams({ q: '  ', salaryFrom: 0, remote: false, page: 1 })).toEqual({})
  })

  it('keeps meaningful values and trims the query', () => {
    expect(
      normalizeVacanciesParams({ q: ' react ', city: 1, salaryFrom: 30000, remote: true, page: 2 }),
    ).toEqual({ q: 'react', city: 1, salaryFrom: 30000, remote: true, page: 2 })
  })
})

describe('toSearchParams', () => {
  it('sends remote as 1', () => {
    expect(toSearchParams({ remote: true })).toEqual({ remote: 1 })
  })
})
