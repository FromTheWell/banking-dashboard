import { z } from 'zod';

export const CurrencySchema = z.enum(['EUR', 'USD', 'GBP']);

// Amounts are integers in minor units (cents, pence) to avoid float maths.
// Example: { minorUnits: 324567, currency: 'EUR' } is €3,245.67.
export const MoneySchema = z.object({
  minorUnits: z.number().int(),
  currency: CurrencySchema,
});

export const AccountTypeSchema = z.enum(['checking', 'savings', 'credit']);

export const AccountSchema = z.object({
  id: z.string().min(1),
  bankName: z.string().min(1),
  name: z.string().min(1),
  type: AccountTypeSchema,
  iban: z.string().min(1),
  balance: MoneySchema,
});

export const AccountsSchema = z.array(AccountSchema);

export type Currency = z.infer<typeof CurrencySchema>;
export type Money = z.infer<typeof MoneySchema>;
export type AccountType = z.infer<typeof AccountTypeSchema>;
export type Account = z.infer<typeof AccountSchema>;
