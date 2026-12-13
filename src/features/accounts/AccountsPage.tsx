import { useState } from 'react'
import { AccountCard } from './AccountCard'
import { BalanceTotals } from './BalanceTotals'
import { PrivacyToggle } from './PrivacyToggle'
import { useAccounts } from './useAccounts'
import styles from './AccountsPage.module.scss'

export function AccountsPage() {
  const query = useAccounts()
  // One switch for every balance on the page, hidden by default for privacy
  // on a shared or visible screen.
  const [balancesShown, setBalancesShown] = useState(false)
  const hasAccounts = query.isSuccess && query.data.length > 0

  return (
    <main>
      <div className={styles.header}>
        <h1>Your accounts</h1>
        {hasAccounts && (
          <PrivacyToggle
            shown={balancesShown}
            onToggle={() => setBalancesShown((shown) => !shown)}
          />
        )}
      </div>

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
          <BalanceTotals accounts={query.data} shown={balancesShown} />
          <ul className={styles.grid}>
            {query.data.map((account) => (
              <li key={account.id}>
                <AccountCard account={account} balanceShown={balancesShown} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
