import { AccountCard } from './AccountCard'
import { BalanceTotals } from './BalanceTotals'
import { useBalanceVisibility } from '../../hooks/useBalanceVisibility'
import { useAccounts } from './useAccounts'
import styles from './AccountsPage.module.scss'

export function AccountsPage() {
  const query = useAccounts()
  // One switch for every balance in the app, hidden by default for privacy
  // on a shared or visible screen.
  const balances = useBalanceVisibility()
  const hasAccounts = query.isSuccess && query.data.length > 0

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

      {hasAccounts && (
        <>
          <BalanceTotals
            accounts={query.data}
            shown={balances.shown}
            onToggle={balances.toggle}
          />
          <ul className={styles.grid}>
            {query.data.map((account) => (
              <li key={account.id}>
                <AccountCard account={account} balanceShown={balances.shown} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
