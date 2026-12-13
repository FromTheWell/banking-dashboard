import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { useDebounce } from '../../hooks/useDebounce'
import { useAccounts } from '../accounts/useAccounts'
import { AccountHeader } from './AccountHeader'
import { TransactionDetailPanel } from './TransactionDetailPanel'
import { TransactionFiltersBar } from './TransactionFiltersBar'
import { TransactionTable } from './TransactionTable'
import { useOpenTransaction } from './useOpenTransaction'
import { useTransactionFilters } from './useTransactionFilters'
import { useTransactions } from './useTransactions'
import styles from './TransactionsPage.module.scss'

export function TransactionsPage() {
  const { accountId = '' } = useParams()
  const { filters, setFilter, clearFilters, hasActiveFilters } =
    useTransactionFilters()

  // The input updates the URL immediately; only the request is debounced.
  const debouncedQ = useDebounce(filters.q)
  const query = useTransactions(accountId, { ...filters, q: debouncedQ })
  const detail = useOpenTransaction()

  // Reuses the cached accounts list: no extra request.
  const account = useAccounts().data?.find((a) => a.id === accountId)

  if (query.error instanceof ApiError && query.error.status === 404) {
    return (
      <main>
        <h1>Account not found</h1>
        <Link to="/">Back to accounts</Link>
      </main>
    )
  }

  return (
    <main>
      <Link to="/" className={styles.back}>
        ← Back to accounts
      </Link>
      <AccountHeader accountId={accountId} account={account} />

      <TransactionFiltersBar filters={filters} onChange={setFilter} />

      <div className={styles.results}>
        {query.isPending && <p role="status">Loading transactions…</p>}

        {query.isError && (
          <div role="alert">
            <p>We couldn't load your transactions.</p>
            <button type="button" onClick={() => query.refetch()}>
              Try again
            </button>
          </div>
        )}

        {query.isSuccess && query.data.length === 0 && (
          <div>
            {hasActiveFilters ? (
              <>
                <p>No transactions match your filters.</p>
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              </>
            ) : (
              <p>No transactions yet.</p>
            )}
          </div>
        )}

        {query.isSuccess && query.data.length > 0 && (
          <TransactionTable
            transactions={query.data}
            // Day headings only make sense in date order, not sorted by amount.
            groupByDate={filters.sort.startsWith('date')}
            isUpdating={query.isPlaceholderData}
          />
        )}
      </div>

      {detail.openTransactionId && (
        <TransactionDetailPanel
          // A new id means a new panel: fresh state, opened again.
          key={detail.openTransactionId}
          accountId={accountId}
          transactionId={detail.openTransactionId}
          onClose={detail.close}
        />
      )}
    </main>
  )
}
