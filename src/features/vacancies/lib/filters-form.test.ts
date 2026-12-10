import { describe, expect, it } from 'vitest'

import { filtersFormSchema, toFiltersFormValues, type FiltersFormValues } from './filters-form'

const empty: FiltersFormValues = { q: '', city: '', salaryFrom: '', remote: false }

function submit(values: Partial<FiltersFormValues>) {
  return filtersFormSchema.safeParse({ ...empty, ...values })
}

describe('filtersFormSchema', () => {
  it('turns an empty form into no filters', () => {
    expect(submit({}).data).toEqual({})
  })

  it('turns filled fields into search params', () => {
    expect(submit({ q: ' react ', city: '2', salaryFrom: '30000', remote: true }).data).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
    })
  })

  it('accepts a salary with spaces between digit groups', () => {
    expect(submit({ salaryFrom: '25 000' }).data).toEqual({ salaryFrom: 25000 })
    expect(submit({ salaryFrom: '25\u00a0000' }).data).toEqual({ salaryFrom: 25000 })
  })

  it('treats zero salary as no filter', () => {
    expect(submit({ salaryFrom: '0' }).data).toEqual({})
  })

  it('rejects a salary that is not a whole number', () => {
    for (const salaryFrom of ['abc', '-5', '25.5', '1e4']) {
      const result = submit({ salaryFrom })
      expect(result.error?.issues.map((issue) => issue.message)).toEqual(['Вкажіть суму цифрами'])
    }
  })

  it('rejects a salary above the limit', () => {
    expect(submit({ salaryFrom: '1000000' }).success).toBe(true)
    expect(submit({ salaryFrom: '1000001' }).error?.issues[0]?.message).toMatch(/^Не більше 1/)
  })
})

describe('toFiltersFormValues', () => {
  it('fills the form from search params', () => {
    expect(toFiltersFormValues({ q: 'react', city: 2, salaryFrom: 30000, remote: true })).toEqual({
      q: 'react',
      city: '2',
      salaryFrom: '30000',
      remote: true,
    })
  })

  it('selects all cities when there is no city', () => {
    expect(toFiltersFormValues({ page: 2 })).toEqual(empty)
  })
})
