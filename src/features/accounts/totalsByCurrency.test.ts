import { describe, expect, it } from 'vitest'
import type { Account, Money } from '../../api/schemas'
import { totalsByCurrency } from './totalsByCurrency'

const account = (id: string, balance: Money): Account => ({
  id,
  bankName: 'Test Bank',
  name: `Account ${id}`,
  type: 'checking',
  iban: 'ES00 0000 0000 0000 0000 0000',
  balance,
})

describe('totalsByCurrency', () => {
  it('adds balances per currency, in order of first appearance', () => {
    expect(
      totalsByCurrency([
        account('a', { minorUnits: 1000, currency: 'EUR' }),
        account('b', { minorUnits: 250, currency: 'GBP' }),
        account('c', { minorUnits: 2050, currency: 'EUR' }),
      ]),
    ).toEqual([
      { minorUnits: 3050, currency: 'EUR' },
      { minorUnits: 250, currency: 'GBP' },
    ])
  })

  it('subtracts negative balances such as credit card debt', () => {
    expect(
      totalsByCurrency([
        account('a', { minorUnits: 10000, currency: 'EUR' }),
        account('b', { minorUnits: -43215, currency: 'EUR' }),
      ]),
    ).toEqual([{ minorUnits: -33215, currency: 'EUR' }])
  })

  it('keeps a currency whose total is zero', () => {
    expect(
      totalsByCurrency([
        account('a', { minorUnits: 500, currency: 'USD' }),
        account('b', { minorUnits: -500, currency: 'USD' }),
      ]),
    ).toEqual([{ minorUnits: 0, currency: 'USD' }])
  })

  it('returns nothing for no accounts', () => {
    expect(totalsByCurrency([])).toEqual([])
  })
})
