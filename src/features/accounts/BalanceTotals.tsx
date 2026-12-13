import type { Account } from '../../api/schemas'
import { formatMoney } from '../../lib/money'
import { totalsByCurrency } from './totalsByCurrency'
import styles from './BalanceTotals.module.scss'

type Props = { accounts: Account[] }

export function BalanceTotals({ accounts }: Props) {
  return (
    <section aria-labelledby="totals-heading" className={styles.totals}>
      <h2 id="totals-heading" className={styles.heading}>
        Total balance
      </h2>
      <dl className={styles.list}>
        {totalsByCurrency(accounts).map((total) => (
          <div key={total.currency} className={styles.item}>
            <dt className={styles.currency}>{total.currency}</dt>
            <dd
              className={`${styles.amount} ${total.minorUnits < 0 ? styles.negative : ''}`}
            >
              {formatMoney(total)}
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
