import { apiGet } from './client'
import { TransactionSchema, TransactionsSchema, type Category } from './schemas'

export const SORT_OPTIONS = [
  'date_desc',
  'date_asc',
  'amount_desc',
  'amount_asc',
] as const
export type SortOption = (typeof SORT_OPTIONS)[number]
export const DEFAULT_SORT: SortOption = 'date_desc'

export type TransactionFilters = {
  q: string
  category: Category | null
  sort: SortOption
}

export function getTransactions(
  accountId: string,
  filters: TransactionFilters,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ sort: filters.sort })
  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)

  return apiGet(
    `/accounts/${encodeURIComponent(accountId)}/transactions?${params}`,
    TransactionsSchema,
    signal,
  )
}

export function getTransaction(
  accountId: string,
  transactionId: string,
  signal?: AbortSignal,
) {
  return apiGet(
    `/accounts/${encodeURIComponent(accountId)}/transactions/${encodeURIComponent(transactionId)}`,
    TransactionSchema,
    signal,
  )
}
