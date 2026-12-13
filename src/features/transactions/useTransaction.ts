import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { Transaction } from '../../api/schemas'
import { getTransaction } from '../../api/transactions'

export function useTransaction(accountId: string, transactionId: string) {
  const queryClient = useQueryClient()

  // Opened from the list, the transaction is already in a cached list query
  // (['transactions', accountId, filters]), parsed by Zod when it was fetched.
  const findInLists = () => {
    const lists = queryClient.getQueriesData<Transaction[]>({
      queryKey: ['transactions', accountId],
    })
    for (const [queryKey, list] of lists) {
      const transaction = list?.find((t) => t.id === transactionId)
      if (transaction) {
        const updatedAt = queryClient.getQueryState(queryKey)?.dataUpdatedAt
        return { transaction, updatedAt }
      }
    }
    return undefined
  }

  return useQuery({
    queryKey: ['transaction', accountId, transactionId],
    queryFn: ({ signal }) => getTransaction(accountId, transactionId, signal),
    // Show the cached copy at once, with no loading state. It counts as fresh
    // as the list it came from, so staleTime decides when to refetch. A deep
    // link with nothing cached fetches it.
    initialData: () => findInLists()?.transaction,
    initialDataUpdatedAt: () => findInLists()?.updatedAt,
  })
}
