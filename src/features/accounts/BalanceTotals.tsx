import type { Account } from '../../api/schemas'
import { MaskedMoney } from '../../components/MaskedMoney'
import { totalsByCurrency } from './totalsByCurrency'
import styles from './BalanceTotals.module.scss'

// Hidden together with the account balances: with one account in a
// currency, its total would give that balance away.
type Props = { accounts: Account[]; shown: boolean }

export function BalanceTotals({ accounts, shown }: Props) {
  return (
    <section aria-labelledby="totals-heading" className={styles.totals}>
      <h2 id="totals-heading" className={styles.heading}>
        Total balance
      </h2>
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
