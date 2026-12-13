import type { Transaction } from '../../api/schemas'
import { formatMoney } from '../../lib/money'
import { CATEGORY_LABELS } from './categoryLabels'
import styles from './TransactionTable.module.scss'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

type Props = { transactions: Transaction[]; isUpdating?: boolean }

export function TransactionTable({ transactions, isUpdating = false }: Props) {
  return (
    <table className={styles.table} aria-busy={isUpdating}>
      <caption className="visually-hidden">Transactions</caption>
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Description</th>
          <th scope="col">Category</th>
          <th scope="col" className={styles.amount}>
            Amount
          </th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((t) => {
          const incoming = t.amount.minorUnits > 0
          return (
            <tr key={t.id}>
              <td>
                <time dateTime={t.date}>
                  {dateFormatter.format(new Date(t.date))}
                </time>
              </td>
              <td>{t.description}</td>
              <td>{CATEGORY_LABELS[t.category]}</td>
              <td
                className={`${styles.amount} ${incoming ? styles.incoming : styles.outgoing}`}
              >
                {/* Sign carries the meaning, not only the colour (accessibility). */}
                {incoming ? '+' : ''}
                {formatMoney(t.amount)}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
