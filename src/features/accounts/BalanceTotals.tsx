import type { Account } from '../../api/schemas'
import { MaskedMoney } from '../../components/MaskedMoney'
import { PrivacyToggle } from '../../components/PrivacyToggle'
import { totalsByCurrency } from './totalsByCurrency'
import styles from './BalanceTotals.module.scss'

// Hidden together with the account balances: with one account in a
// currency, its total would give that balance away. The eye in this card's
// corner is the switch for every balance in the app.
type Props = { accounts: Account[]; shown: boolean; onToggle: () => void }

export function BalanceTotals({ accounts, shown, onToggle }: Props) {
  return (
    <section aria-labelledby="totals-heading" className={styles.totals}>
      <div className={styles.header}>
        <h2 id="totals-heading" className={styles.heading}>
          Total balance
        </h2>
        <PrivacyToggle shown={shown} onToggle={onToggle} />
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
