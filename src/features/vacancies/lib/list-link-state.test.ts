import { describe, expect, it } from 'vitest'

import { parseListLinkState } from './list-link-state'

describe('parseListLinkState', () => {
  it('accepts the search of the list', () => {
    expect(parseListLinkState({ listSearch: '?q=react&page=2' })).toEqual({
      listSearch: '?q=react&page=2',
    })
    expect(parseListLinkState({ listSearch: '' })).toEqual({ listSearch: '' })
  })

  it.each([null, undefined, 'state', {}, { listSearch: 5 }, { listSearch: '/evil.com' }])(
    'ignores %o',
    (state) => {
      expect(parseListLinkState(state)).toBeUndefined()
    },
  )
})
