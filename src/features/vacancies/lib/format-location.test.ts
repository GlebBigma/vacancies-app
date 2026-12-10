import { describe, expect, it } from 'vitest'

import { formatLocation } from './format-location'

const kyiv = { id: 1, name: 'Київ' }

describe('formatLocation', () => {
  it('joins city and remote', () => {
    expect(formatLocation(kyiv, true)).toBe('Київ · Віддалено')
  })

  it('shows only the city', () => {
    expect(formatLocation(kyiv, false)).toBe('Київ')
  })

  it('shows only remote when there is no city', () => {
    expect(formatLocation(null, true)).toBe('Віддалено')
  })

  it('returns null without city and remote', () => {
    expect(formatLocation(null, false)).toBeNull()
  })
})
