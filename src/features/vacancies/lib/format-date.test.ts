import { describe, expect, it } from 'vitest'

import { formatFullDate, formatRelativeDate } from './format-date'

// Часовий пояс тестів зафіксований у Europe/Kyiv (vite.config.ts), тож календарні дні не залежать від машини
const now = new Date('2026-12-09T14:00:00+02:00')

function ago(iso: string) {
  return formatRelativeDate(iso, now)
}

describe('formatRelativeDate', () => {
  it('shows «щойно» for the last minute and for future dates', () => {
    expect(ago('2026-12-09T13:59:30+02:00')).toBe('щойно')
    expect(ago('2026-12-09T14:05:00+02:00')).toBe('щойно')
  })

  it('shows minutes', () => {
    expect(ago('2026-12-09T13:55:00+02:00')).toBe('5 хвилин тому')
    expect(ago('2026-12-09T13:59:00+02:00')).toBe('1 хвилину тому')
  })

  it('shows hours within the last 24 hours, even across midnight', () => {
    expect(ago('2026-12-09T12:00:00+02:00')).toBe('2 години тому')
    expect(ago('2026-12-09T09:00:00+02:00')).toBe('5 годин тому')
    expect(ago('2026-12-08T17:00:00+02:00')).toBe('21 годину тому')
  })

  it('shows «вчора» instead of Intl «учора»', () => {
    expect(ago('2026-12-08T10:00:00+02:00')).toBe('вчора')
  })

  it('counts calendar days up to a week', () => {
    expect(ago('2026-12-07T20:00:00+02:00')).toBe('2 дні тому')
    expect(ago('2026-12-04T10:00:00+02:00')).toBe('5 днів тому')
    expect(ago('2026-12-03T10:00:00+02:00')).toBe('6 днів тому')
  })

  it('shows a date from seven days on', () => {
    expect(ago('2026-12-02T10:00:00+02:00')).toBe('2 грудня')
    expect(ago('2026-11-13T19:04:00+02:00')).toBe('13 листопада')
    expect(ago('2025-12-01T10:00:00+02:00')).toBe('1 грудня 2025')
  })

  it('counts days correctly across the switch to summer time', () => {
    // 29 березня 2026 у Києві триває 23 години
    const afterSwitch = new Date('2026-03-30T10:00:00+03:00')
    expect(formatRelativeDate('2026-03-28T10:00:00+02:00', afterSwitch)).toBe('2 дні тому')
  })
})

describe('formatFullDate', () => {
  it('formats without the « р.» suffix', () => {
    expect(formatFullDate('2026-11-28T11:05:00.000Z')).toBe('28 листопада 2026')
  })
})
