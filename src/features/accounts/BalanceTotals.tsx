import { useState } from 'react'
import type { Account } from '../../api/schemas'
import { MaskedMoney } from './MaskedMoney'
import { PrivacyToggle } from './PrivacyToggle'
import { totalsByCurrency } from './totalsByCurrency'
import styles from './BalanceTotals.module.scss'

type Props = { accounts: Account[] }

export function BalanceTotals({ accounts }: Props) {
  // Hidden by default like the account balances: with one account in a
  // currency, its total would give that balance away.
  const [shown, setShown] = useState(false)

  return (
    <section aria-labelledby="totals-heading" className={styles.totals}>
      <div className={styles.header}>
        <h2 id="totals-heading" className={styles.heading}>
          Total balance
        </h2>
        <PrivacyToggle
          shown={shown}
          onToggle={() => setShown((s) => !s)}
          subject="total balance"
        />
      </div>
      <dl className={styles.list}>
        {totalsByCurrency(accounts).map((total) => (
          <div key={total.currency} className={styles.item}>
            <dt className={styles.currency}>{total.currency}</dt>
            <dd className={styles.amount}>
              <MaskedMoney
                money={total}
                hidden={!shown}
                className={shown && total.minorUnits < 0 ? styles.negative : ''}
              />
            </dd>
          </div>
        ))}
      </dl>
      <p className={styles.note}>
        Per currency, without conversion. Credit card balances count as
        negative.
      </p>
    </section>
  )
}
