import { AccountCard } from './AccountCard'
import { BalanceTotals } from './BalanceTotals'
import { useAccounts } from './useAccounts'
import styles from './AccountsPage.module.scss'

export function AccountsPage() {
  const query = useAccounts()

  return (
    <main>
      <h1>Your accounts</h1>

      {query.isPending && <p role="status">Loading accounts…</p>}

      {query.isError && (
        <div role="alert">
          <p>We couldn't load your accounts.</p>
          <button type="button" onClick={() => query.refetch()}>
            Try again
          </button>
        </div>
      )}

      {query.isSuccess && query.data.length === 0 && (
        <p>You haven't connected any accounts yet.</p>
      )}

      {query.isSuccess && query.data.length > 0 && (
        <>
          <BalanceTotals accounts={query.data} />
          <ul className={styles.grid}>
            {query.data.map((account) => (
              <li key={account.id}>
                <AccountCard account={account} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
