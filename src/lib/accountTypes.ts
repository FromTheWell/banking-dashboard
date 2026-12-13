import type { Account } from '../api/schemas'

// Display names for account types, shared by the account card and the account header.
export const ACCOUNT_TYPE_LABELS: Record<Account['type'], string> = {
  checking: 'Current',
  savings: 'Savings',
  credit: 'Credit card',
}
