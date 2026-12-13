import { describe, expect, it } from 'vitest'
import { formatMoney, parseAmountToMinor } from './money'

describe('formatMoney', () => {
  it('formats minor units as a currency amount', () => {
    expect(formatMoney({ minorUnits: 324567, currency: 'EUR' })).toBe(
      '€3,245.67',
    )
  })

  it('formats zero', () => {
    expect(formatMoney({ minorUnits: 0, currency: 'GBP' })).toBe('£0.00')
  })

  it('formats negative amounts with a minus sign', () => {
    expect(formatMoney({ minorUnits: -43215, currency: 'EUR' })).toBe(
      '-€432.15',
    )
  })

  it('keeps single minor units exact', () => {
    expect(formatMoney({ minorUnits: 5, currency: 'EUR' })).toBe('€0.05')
    expect(formatMoney({ minorUnits: -1, currency: 'GBP' })).toBe('-£0.01')
  })

  it('uses the right symbol for each supported currency', () => {
    expect(formatMoney({ minorUnits: 152040, currency: 'USD' })).toBe(
      'US$1,520.40',
    )
    expect(formatMoney({ minorUnits: 231055, currency: 'GBP' })).toBe(
      '£2,310.55',
    )
  })

  it('respects the locale argument', () => {
    expect(
      formatMoney({ minorUnits: 1234567, currency: 'EUR' }, 'de-DE'),
    ).toMatch(/^12\.345,67\s€$/)
  })
})

describe('parseAmountToMinor', () => {
  it.each([
    ['12', 1200],
    ['12.5', 1250],
    ['12,50', 1250],
    ['0.01', 1],
  ])('parses %s as %i', (input, expected) => {
    expect(parseAmountToMinor(input)).toBe(expected)
  })

  it.each(['', 'abc', '12.345', '-5', '1e3'])('rejects %s', (input) => {
    expect(parseAmountToMinor(input)).toBeNull()
  })
})
