import { describe, expect, it } from 'vitest'
import { accounts, transactions } from '../mocks/data'
import {
  AccountsSchema,
  MoneySchema,
  PaymentSchema,
  TransactionSchema,
  TransactionsSchema,
} from './schemas'

describe('AccountsSchema', () => {
  it('accepts the mock accounts', () => {
    expect(AccountsSchema.safeParse(accounts).success).toBe(true)
  })

  it('rejects an account with a missing field', () => {
    const withoutIban = { ...accounts[0], iban: undefined }
    expect(AccountsSchema.safeParse([withoutIban]).success).toBe(false)
  })
})

describe('MoneySchema', () => {
  it('accepts zero and negative amounts in minor units', () => {
    expect(
      MoneySchema.safeParse({ minorUnits: 0, currency: 'GBP' }).success,
    ).toBe(true)
    expect(
      MoneySchema.safeParse({ minorUnits: -43215, currency: 'EUR' }).success,
    ).toBe(true)
  })

  it('rejects decimal amounts', () => {
    expect(
      MoneySchema.safeParse({ minorUnits: 3245.67, currency: 'EUR' }).success,
    ).toBe(false)
  })

  it('rejects unsupported currencies', () => {
    expect(
      MoneySchema.safeParse({ minorUnits: 100, currency: 'JPY' }).success,
    ).toBe(false)
  })
})

describe('TransactionSchema', () => {
  const valid = transactions[0]

  it('accepts the mock transactions', () => {
    expect(TransactionsSchema.safeParse(transactions).success).toBe(true)
  })

  it('rejects a date that is not ISO 8601', () => {
    expect(
      TransactionSchema.safeParse({ ...valid, date: '01/12/2026' }).success,
    ).toBe(false)
  })

  it('rejects an unknown category', () => {
    expect(
      TransactionSchema.safeParse({ ...valid, category: 'travel' }).success,
    ).toBe(false)
  })

  it('rejects an empty description', () => {
    expect(
      TransactionSchema.safeParse({ ...valid, description: '' }).success,
    ).toBe(false)
  })

  it('accepts a transaction without a counterparty IBAN or reference', () => {
    const cardPayment = {
      ...valid,
      counterpartyIban: undefined,
      reference: undefined,
    }
    expect(TransactionSchema.safeParse(cardPayment).success).toBe(true)
  })

  it('rejects an empty reference or IBAN: absent means leave the field out', () => {
    expect(
      TransactionSchema.safeParse({ ...valid, reference: '' }).success,
    ).toBe(false)
    expect(
      TransactionSchema.safeParse({ ...valid, counterpartyIban: '' }).success,
    ).toBe(false)
  })
})

describe('PaymentSchema', () => {
  const valid = {
    id: 'pay-1',
    status: 'completed',
    createdAt: '2026-12-13T10:00:00Z',
  }

  it('accepts completed and pending payments', () => {
    expect(PaymentSchema.safeParse(valid).success).toBe(true)
    expect(
      PaymentSchema.safeParse({ ...valid, status: 'pending' }).success,
    ).toBe(true)
  })

  it('rejects an unknown status', () => {
    expect(
      PaymentSchema.safeParse({ ...valid, status: 'rejected' }).success,
    ).toBe(false)
  })
})
