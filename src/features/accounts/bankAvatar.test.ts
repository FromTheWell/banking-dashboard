import { describe, expect, it } from 'vitest'
import { accounts } from '../../mocks/data'
import { BANK_COLOR_COUNT, bankColorIndex, bankInitial } from './bankAvatar'

describe('bankColorIndex', () => {
  it('always gives the same bank the same colour', () => {
    expect(bankColorIndex('Aurelian Bank')).toBe(
      bankColorIndex('Aurelian Bank'),
    )
  })

  it('stays within the palette, even for long or unusual names', () => {
    for (const name of ['', 'A', 'Ünïcödé Bänk', 'x'.repeat(500)]) {
      const index = bankColorIndex(name)
      expect(Number.isInteger(index)).toBe(true)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThan(BANK_COLOR_COUNT)
    }
  })

  it('gives each demo bank its own colour', () => {
    const banks = [...new Set(accounts.map((a) => a.bankName))]
    const colours = new Set(banks.map(bankColorIndex))
    expect(colours.size).toBe(banks.length)
  })
})

describe('bankInitial', () => {
  it('returns the first letter in upper case', () => {
    expect(bankInitial('Aurelian Bank')).toBe('A')
    expect(bankInitial('  kestrel bank')).toBe('K')
  })

  it('returns an empty string for an empty name', () => {
    expect(bankInitial('')).toBe('')
  })
})
