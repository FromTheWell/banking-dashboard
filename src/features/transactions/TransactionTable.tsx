import type { Transaction } from '../../api/schemas'
import { dayLabel, groupByDay } from './groupByDay'
import { TransactionRow } from './TransactionRow'
import styles from './TransactionTable.module.scss'

type Props = {
  transactions: Transaction[]
  /** Group rows under day headings ("Today", "12 December"). Only makes sense when sorted by date. */
  groupByDate?: boolean
  isUpdating?: boolean
}

export function TransactionTable({
  transactions,
  groupByDate = false,
  isUpdating = false,
}: Props) {
  const now = new Date()
  // Grouped rows drop the Date column: the day heading already says it.
  const columnCount = groupByDate ? 3 : 4

  return (
    <table className={styles.table} aria-busy={isUpdating}>
      <caption className="visually-hidden">Transactions</caption>
      <thead>
        <tr>
          {!groupByDate && <th scope="col">Date</th>}
          <th scope="col">Description</th>
          <th scope="col" className={styles.category}>
            Category
          </th>
          <th scope="col" className={styles.amount}>
            Amount
          </th>
        </tr>
      </thead>

      {groupByDate ? (
        // One <tbody> per day, headed by a row header for the whole group.
        groupByDay(transactions).map((group) => (
          <tbody key={group.day}>
            <tr>
              <th scope="rowgroup" colSpan={columnCount} className={styles.day}>
                <time dateTime={group.day}>{dayLabel(group.day, now)}</time>
              </th>
            </tr>
            {group.transactions.map((t) => (
              <TransactionRow key={t.id} transaction={t} showDate={false} />
            ))}
          </tbody>
        ))
      ) : (
        <tbody>
          {transactions.map((t) => (
            <TransactionRow key={t.id} transaction={t} showDate />
          ))}
        </tbody>
      )}
    </table>
  )
}
