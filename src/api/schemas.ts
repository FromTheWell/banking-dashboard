import { z } from 'zod'

export const CurrencySchema = z.enum(['EUR', 'USD', 'GBP'])

// Amounts are integers in minor units (cents, pence) to avoid float maths.
// Example: { minorUnits: 324567, currency: 'EUR' } is €3,245.67.
export const MoneySchema = z.object({
  minorUnits: z.number().int(),
  currency: CurrencySchema,
})

export const AccountTypeSchema = z.enum(['checking', 'savings', 'credit'])

export const AccountSchema = z.object({
  id: z.string().min(1),
  bankName: z.string().min(1),
  name: z.string().min(1),
  type: AccountTypeSchema,
  iban: z.string().min(1),
  balance: MoneySchema,
})

export const AccountsSchema = z.array(AccountSchema)

export type Currency = z.infer<typeof CurrencySchema>
export type Money = z.infer<typeof MoneySchema>
export type AccountType = z.infer<typeof AccountTypeSchema>
export type Account = z.infer<typeof AccountSchema>

export const CategorySchema = z.enum([
  'groceries',
  'transport',
  'bills',
  'salary',
  'shopping',
  'other',
])

export const TransactionSchema = z.object({
  id: z.string().min(1),
  accountId: z.string().min(1),
  date: z.iso.datetime(), // ISO 8601, e.g. "2026-12-01T10:30:00Z"
  description: z.string().min(1),
  category: CategorySchema,
  amount: MoneySchema, // negative minorUnits = outgoing
  // Only for transfers: card payments have no IBAN or reference.
  counterpartyIban: z.string().min(1).optional(), // the other party's account
  reference: z.string().min(1).optional(), // the message sent with a transfer
})

export const TransactionsSchema = z.array(TransactionSchema)

export type Category = z.infer<typeof CategorySchema>
export type Transaction = z.infer<typeof TransactionSchema>

export const PaymentSchema = z.object({
  id: z.string().min(1),
  // 'pending': accepted, but the bank hasn't settled it yet (see docs/DECISIONS.md).
  status: z.enum(['pending', 'completed']),
  createdAt: z.iso.datetime(),
})

export type Payment = z.infer<typeof PaymentSchema>

export type PaymentRequest = {
  fromAccountId: string
  payeeName: string
  payeeIban: string
  amount: Money
  reference: string
}
