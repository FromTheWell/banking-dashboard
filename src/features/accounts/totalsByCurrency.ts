import type { Account, Money } from '../../api/schemas'

/**
 * Adds up balances per currency, in the order each currency first appears.
 * Currencies are never mixed: converting would need exchange rates.
 * Credit card balances are negative, so debt lowers the total.
 */
export function totalsByCurrency(accounts: Account[]): Money[] {
  const totals = new Map<Money['currency'], number>()
  for (const { balance } of accounts) {
    totals.set(
      balance.currency,
      (totals.get(balance.currency) ?? 0) + balance.minorUnits,
    )
  }
  return [...totals].map(([currency, minorUnits]) => ({ minorUnits, currency }))
}
