import { describe, expect, it } from 'vitest'

import { ELLIPSIS, getPaginationItems } from './pagination'

const _ = ELLIPSIS

describe('getPaginationItems', () => {
  it('shows every page when there are five or fewer', () => {
    expect(getPaginationItems(1, 1)).toEqual([1])
    expect(getPaginationItems(2, 4)).toEqual([1, 2, 3, 4])
    expect(getPaginationItems(5, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('collapses the end near the first page', () => {
    expect(getPaginationItems(1, 10)).toEqual([1, 2, 3, _, 10])
    expect(getPaginationItems(3, 10)).toEqual([1, 2, 3, _, 10])
  })

  it('collapses both sides in the middle', () => {
    expect(getPaginationItems(4, 10)).toEqual([1, _, 4, _, 10])
    expect(getPaginationItems(7, 10)).toEqual([1, _, 7, _, 10])
  })

  it('collapses the start near the last page', () => {
    expect(getPaginationItems(8, 10)).toEqual([1, _, 8, 9, 10])
    expect(getPaginationItems(10, 10)).toEqual([1, _, 8, 9, 10])
  })

  it('always returns five items when pages do not fit', () => {
    for (let page = 1; page <= 12; page++) {
      expect(getPaginationItems(page, 12)).toHaveLength(5)
    }
  })

  it('never hides a single page behind the ellipsis', () => {
    expect(getPaginationItems(3, 6)).toEqual([1, 2, 3, _, 6])
    expect(getPaginationItems(4, 6)).toEqual([1, _, 4, 5, 6])
  })
})
