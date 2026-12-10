import { describe, expect, it } from 'vitest'

import { getVacancyPath, parseVacancyId } from './vacancy-path'

describe('getVacancyPath', () => {
  it('builds the vacancy URL', () => {
    expect(getVacancyPath(1001)).toBe('/vacancies/1001')
  })
})

describe('parseVacancyId', () => {
  it('reads a positive integer', () => {
    expect(parseVacancyId('1001')).toBe(1001)
  })

  it.each([undefined, '', 'abc', '0', '-1', '1001.5', '+5', '1e3'])('rejects %s', (value) => {
    expect(parseVacancyId(value)).toBeUndefined()
  })
})
