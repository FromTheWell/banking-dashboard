import { describe, expect, it } from 'vitest'
import { PaymentFormSchema, type PaymentFormValues } from './paymentFormSchema'

const valid: PaymentFormValues = {
  fromAccountId: 'acc-001',
  payeeName: 'Acme Ltd',
  payeeIban: 'DE89 3704 0044 0532 0130 00',
  amount: '25.50',
  reference: 'Rent',
}

/** Messages per field, for a form with the given overrides. */
function errorsFor(overrides: Partial<PaymentFormValues>) {
  const result = PaymentFormSchema.safeParse({ ...valid, ...overrides })
  if (result.success) return {}
  return Object.fromEntries(
    result.error.issues.map((i) => [i.path[0], i.message]),
  )
}

describe('PaymentFormSchema', () => {
  it('parses a valid form into request-ready values', () => {
    expect(PaymentFormSchema.parse(valid)).toEqual({
      fromAccountId: 'acc-001',
      payeeName: 'Acme Ltd',
      payeeIban: 'DE89370400440532013000',
      amount: 2550,
      reference: 'Rent',
    })
  })

  it('normalises the IBAN: strips spaces and upper-cases it', () => {
    expect(
      PaymentFormSchema.parse({
        ...valid,
        payeeIban: ' de89 3704 0044 0532 0130 00 ',
      }).payeeIban,
    ).toBe('DE89370400440532013000')
  })

  it('trims the payee name and reference', () => {
    const data = PaymentFormSchema.parse({
      ...valid,
      payeeName: '  Acme Ltd  ',
      reference: '  Rent ',
    })
    expect(data.payeeName).toBe('Acme Ltd')
    expect(data.reference).toBe('Rent')
  })

  it('accepts an empty reference', () => {
    expect(PaymentFormSchema.parse({ ...valid, reference: '' }).reference).toBe(
      '',
    )
  })

  it('requires an account', () => {
    expect(errorsFor({ fromAccountId: '' })).toEqual({
      fromAccountId: 'Choose the account to pay from',
    })
  })

  it.each(['', ' ', 'A', '   A   '])('rejects payee name %j', (payeeName) => {
    expect(errorsFor({ payeeName })).toEqual({
      payeeName: 'Enter the payee name',
    })
  })

  it('rejects a payee name over 70 characters', () => {
    expect(errorsFor({ payeeName: 'A'.repeat(71) })).toEqual({
      payeeName: 'Use 70 characters or fewer',
    })
  })

  it.each([
    '',
    'DE89',
    '1289370400440532013000',
    'DE8X370400440532013000',
    'DE89-3704-0044-0532-0130-00',
  ])('rejects IBAN %j', (payeeIban) => {
    expect(errorsFor({ payeeIban })).toEqual({
      payeeIban: 'Enter a valid IBAN',
    })
  })

  it.each(['', '0', '0.00', 'abc', '-5', '12.345'])(
    'rejects amount %j',
    (amount) => {
      expect(errorsFor({ amount })).toEqual({
        amount: 'Enter an amount greater than 0, e.g. 25.50',
      })
    },
  )

  it('rejects a reference over 18 characters', () => {
    expect(errorsFor({ reference: 'A'.repeat(19) })).toEqual({
      reference: 'Use 18 characters or fewer',
    })
  })
})
