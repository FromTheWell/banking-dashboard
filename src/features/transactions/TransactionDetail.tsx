import type { Transaction } from '../../api/schemas'
import { formatIban } from '../../lib/iban'
import { formatMoney } from '../../lib/money'
import { CopyButton } from '../../components/CopyButton'
import { formatDateTime } from './formatDateTime'
import styles from './TransactionDetail.module.scss'

type Props = { transaction: Transaction; headingId: string }

export function TransactionDetail({ transaction: t, headingId }: Props) {
  const incoming = t.amount.minorUnits > 0
  // The other party's IBAN in full: the user may need it to pay them again.
  // The user's own IBANs stay masked elsewhere.
  const iban = t.counterpartyIban && formatIban(t.counterpartyIban)

  return (
    <>
      <h2 id={headingId} className={styles.description}>
        {t.description}
      </h2>
      {/* Sign carries the meaning, not only the colour (accessibility). */}
      <p className={`${styles.amount} ${incoming ? styles.incoming : ''}`}>
        {incoming ? '+' : ''}
        {formatMoney(t.amount)}
      </p>

      <dl className={styles.details}>
        <dt>Date</dt>
        <dd>
          <time dateTime={t.date}>{formatDateTime(new Date(t.date))}</time>
        </dd>

        {iban && (
          <>
            <dt>{incoming ? 'From account' : 'To account'}</dt>
            <dd className={styles.iban}>
              <span>{iban}</span>
              <CopyButton text={iban} label="Copy IBAN" />
            </dd>
          </>
        )}

        <dt>Reference</dt>
        <dd>
          {t.reference ?? <span className={styles.none}>No reference</span>}
        </dd>
      </dl>
    </>
  )
}
