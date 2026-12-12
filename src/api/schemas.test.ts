import { describe, expect, it } from 'vitest';
import { accounts } from '../mocks/data';
import { AccountsSchema, MoneySchema } from './schemas';

describe('AccountsSchema', () => {
  it('accepts the mock accounts', () => {
    expect(AccountsSchema.safeParse(accounts).success).toBe(true);
  });

  it('rejects an account with a missing field', () => {
    const withoutIban = { ...accounts[0], iban: undefined };
    expect(AccountsSchema.safeParse([withoutIban]).success).toBe(false);
  });
});

describe('MoneySchema', () => {
  it('accepts zero and negative amounts in minor units', () => {
    expect(MoneySchema.safeParse({ minorUnits: 0, currency: 'GBP' }).success).toBe(true);
    expect(MoneySchema.safeParse({ minorUnits: -43215, currency: 'EUR' }).success).toBe(true);
  });

  it('rejects decimal amounts', () => {
    expect(MoneySchema.safeParse({ minorUnits: 3245.67, currency: 'EUR' }).success).toBe(false);
  });

  it('rejects unsupported currencies', () => {
    expect(MoneySchema.safeParse({ minorUnits: 100, currency: 'JPY' }).success).toBe(false);
  });
});
