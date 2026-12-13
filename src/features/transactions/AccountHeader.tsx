import { Link } from 'react-router-dom'
import type { Account } from '../../api/schemas'
import { ACCOUNT_TYPE_LABELS } from '../../lib/accountTypes'
import { formatIban, maskIban } from '../../lib/iban'
import { formatMoney } from '../../lib/money'
import { CopyButton } from '../../components/CopyButton'
import styles from './AccountHeader.module.scss'

// `account` is undefined while the accounts list loads: show the title and action only.
type Props = { accountId: string; account?: Account }

export function AccountHeader({ accountId, account }: Props) {
  const negative = account ? account.balance.minorUnits < 0 : false

  return (
    <div className={styles.header}>
      <div className={styles.details}>
        {account && <span className={styles.meta}>{account.bankName}</span>}
        <h1 className={styles.name}>
          {account ? account.name : 'Transactions'}
        </h1>
        {account && (
          <>
            <div className={styles.ibanRow}>
              <span className={styles.meta}>
                {ACCOUNT_TYPE_LABELS[account.type]} · {maskIban(account.iban)}
              </span>
              {/* The screen stays masked; the clipboard gets the full IBAN,
                  which is what the user needs to share to receive money. */}
              <CopyButton
                text={formatIban(account.iban)}
                label="Copy full IBAN"
              />
            </div>
            <p className={styles.balance}>
              <span className={styles.label}>Balance</span>
              <span
                className={`${styles.amount} ${negative ? styles.negative : ''}`}
              >
                {formatMoney(account.balance)}
              </span>
            </p>
          </>
        )}
      </div>
      <Link
        to={`/payments/new?from=${encodeURIComponent(accountId)}`}
        className={styles.action}
      >
        Make a payment
      </Link>
    </div>
  )
}
