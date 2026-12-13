import { describe, expect, it } from 'vitest'
import type { Transaction } from '../../api/schemas'
import { dayLabel, groupByDay, localDay } from './groupByDay'

// Dates are built from local parts so the tests pass in any time zone.
const at = (y: number, m: number, d: number, h = 12) =>
  new Date(y, m - 1, d, h).toISOString()

const txn = (id: string, date: string): Transaction => ({
  id,
  accountId: 'a1',
  date,
  description: id,
  category: 'other',
  amount: { minorUnits: -100, currency: 'EUR' },
})

describe('localDay', () => {
  it('formats the local calendar day with zero padding', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('groupByDay', () => {
  it('groups transactions of the same day, in the order given', () => {
    const groups = groupByDay([
      txn('a', at(2026, 12, 12, 18)),
      txn('b', at(2026, 12, 12, 9)),
      txn('c', at(2026, 12, 10)),
    ])

    expect(groups).toEqual([
      {
        day: '2026-12-12',
        transactions: [
          expect.objectContaining({ id: 'a' }),
          expect.objectContaining({ id: 'b' }),
        ],
      },
      {
        day: '2026-12-10',
        transactions: [expect.objectContaining({ id: 'c' })],
      },
    ])
  })

  it('uses the local day, not the UTC day', () => {
    // 00:30 local time: in time zones east of UTC this is still the day before in UTC.
    const justAfterMidnight = new Date(2026, 11, 12, 0, 30).toISOString()
    const [group] = groupByDay([txn('a', justAfterMidnight)])
    expect(group.day).toBe('2026-12-12')
  })

  it('keeps one group per day even when days are not in order', () => {
    const groups = groupByDay([
      txn('a', at(2026, 12, 12)),
      txn('b', at(2026, 12, 10)),
      txn('c', at(2026, 12, 12)),
    ])
    expect(groups.map((g) => g.day)).toEqual(['2026-12-12', '2026-12-10'])
  })

  it('returns no groups for no transactions', () => {
    expect(groupByDay([])).toEqual([])
  })
})

describe('dayLabel', () => {
  const now = new Date(2026, 11, 13, 10) // 13 December 2026

  it('says "Today" and "Yesterday" for the two most recent days', () => {
    expect(dayLabel('2026-12-13', now)).toBe('Today')
    expect(dayLabel('2026-12-12', now)).toBe('Yesterday')
  })

  it('shows the day and month for other days this year', () => {
    expect(dayLabel('2026-12-11', now)).toBe('11 December')
    expect(dayLabel('2026-01-01', now)).toBe('1 January')
  })

  it('adds the year for days in another year', () => {
    expect(dayLabel('2025-12-31', now)).toBe('31 December 2025')
  })

  it('handles "Yesterday" across a month and a year boundary', () => {
    expect(dayLabel('2026-02-28', new Date(2026, 2, 1))).toBe('Yesterday')
    expect(dayLabel('2025-12-31', new Date(2026, 0, 1))).toBe('Yesterday')
  })
})
