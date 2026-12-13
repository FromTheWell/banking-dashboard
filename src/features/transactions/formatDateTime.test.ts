import { describe, expect, it } from 'vitest'
import { formatDateTime } from './formatDateTime'

// Dates are built from local parts so the tests pass in any time zone.
describe('formatDateTime', () => {
  it('formats as DD/MM/YYYY - HH:MMh with zero padding', () => {
    expect(formatDateTime(new Date(2026, 0, 5, 7, 3))).toBe(
      '05/01/2026 - 07:03h',
    )
  })

  it('uses the 24-hour clock', () => {
    expect(formatDateTime(new Date(2026, 11, 12, 23, 45))).toBe(
      '12/12/2026 - 23:45h',
    )
  })

  it('shows midnight as 00:00h', () => {
    expect(formatDateTime(new Date(2026, 11, 31, 0, 0))).toBe(
      '31/12/2026 - 00:00h',
    )
  })
})
