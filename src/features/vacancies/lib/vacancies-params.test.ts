import { describe, expect, it } from 'vitest'

import {
  hasFilters,
  normalizeVacanciesParams,
  parseVacanciesParams,
  parseVacancyId,
  serializeVacanciesParams,
} from './vacancies-params'

function parse(search: string) {
  return parseVacanciesParams(new URLSearchParams(search))
}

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

describe('parseVacanciesParams', () => {
  it('reads all filters and the page', () => {
    expect(parse('q=react&city=2&salaryFrom=30000&remote=1&page=3')).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
      page: 3,
    })
  })

  it('ignores an invalid value and keeps the other filters', () => {
    expect(parse('q=react&page=abc')).toEqual({ q: 'react' })
    expect(parse('city=1.0&remote=1')).toEqual({ remote: true })
  })

  it.each(['0', '-1', '1.5', '+2', '1e3', '', '99999999999999999999'])(
    'ignores page=%s',
    (page) => {
      expect(parse(`page=${page}`)).toEqual({})
    },
  )

  it('ignores a salary above the limit', () => {
    expect(parse('salaryFrom=1000000')).toEqual({ salaryFrom: 1_000_000 })
    expect(parse('salaryFrom=1000001')).toEqual({})
  })

  it('treats only remote=1 as the remote filter', () => {
    expect(parse('remote=true')).toEqual({})
    expect(parse('remote=0')).toEqual({})
  })

  it('drops an empty query and page 1', () => {
    expect(parse('q=%20%20&page=1')).toEqual({})
  })

  it('takes the first value of a repeated parameter, like the API', () => {
    expect(parse('page=2&page=3')).toEqual({ page: 2 })
  })
})

describe('serializeVacanciesParams', () => {
  it('writes parameters in the format of the API', () => {
    expect(
      serializeVacanciesParams({
        q: 'react',
        city: 2,
        salaryFrom: 30000,
        remote: true,
        page: 3,
      }).toString(),
    ).toBe('q=react&city=2&salaryFrom=30000&remote=1&page=3')
  })

  it('leaves out empty values', () => {
    expect(serializeVacanciesParams({ q: ' ', remote: false, page: 1 }).toString()).toBe('')
  })

  it('round-trips through parseVacanciesParams', () => {
    const params = { q: 'Кам\u2019янець', city: 5, remote: true, page: 2 }
    expect(parseVacanciesParams(serializeVacanciesParams(params))).toEqual(params)
  })
})

describe('hasFilters', () => {
  it('does not count the page as a filter', () => {
    expect(hasFilters({ page: 3 })).toBe(false)
    expect(hasFilters({ q: ' ', remote: false })).toBe(false)
    expect(hasFilters({ remote: true })).toBe(true)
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
