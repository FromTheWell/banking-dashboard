import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getTransactions,
  type TransactionFilters,
} from '../../api/transactions'

export function useTransactions(
  accountId: string,
  filters: TransactionFilters,
) {
  return useQuery({
    queryKey: ['transactions', accountId, filters],
    queryFn: ({ signal }) => getTransactions(accountId, filters, signal),
    placeholderData: keepPreviousData, // keep the table visible while new results load
  })
}
