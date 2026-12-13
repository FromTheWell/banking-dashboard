import { Link } from 'react-router-dom'
import type { Transaction } from '../../api/schemas'
import { formatMoney } from '../../lib/money'
import { CATEGORY_LABELS } from './categoryLabels'
import { useOpenTransaction } from './useOpenTransaction'
import styles from './TransactionTable.module.scss'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

// showDate: off when the rows sit under a day heading that already says the date.
type Props = { transaction: Transaction; showDate: boolean }

export function TransactionRow({ transaction: t, showDate }: Props) {
  const incoming = t.amount.minorUnits > 0
  const { linkTo, linkState } = useOpenTransaction()

  return (
    <tr className={styles.row}>
      {showDate && (
        <td>
          <time dateTime={t.date}>
            {dateFormatter.format(new Date(t.date))}
          </time>
        </td>
      )}
      <td>
        {/* Opens the detail panel. A link, because it changes the URL. */}
        <Link to={linkTo(t.id)} state={linkState} className={styles.detailLink}>
          {t.description}
        </Link>
      </td>
      <td className={styles.category}>
        {/* The label is text, so the colour is never the only signal. */}
        <span className={styles.tag} data-category={t.category}>
          {CATEGORY_LABELS[t.category]}
        </span>
      </td>
      <td
        className={`${styles.amount} ${incoming ? styles.incoming : styles.outgoing}`}
      >
        {/* Sign carries the meaning, not only the colour (accessibility). */}
        {incoming ? '+' : ''}
        {formatMoney(t.amount)}
      </td>
    </tr>
  )
}
