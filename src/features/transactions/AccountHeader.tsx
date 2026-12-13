import { Link } from 'react-router-dom'
import type { Account } from '../../api/schemas'
import { ACCOUNT_TYPE_LABELS } from '../../lib/accountTypes'
import { formatIban, maskIban } from '../../lib/iban'
import { CopyButton } from '../../components/CopyButton'
import { MaskedMoney } from '../../components/MaskedMoney'
import { PrivacyToggle } from '../../components/PrivacyToggle'
import { useBalanceVisibility } from '../../hooks/useBalanceVisibility'
import styles from './AccountHeader.module.scss'

// `account` is undefined while the accounts list loads: show the title and action only.
type Props = { accountId: string; account?: Account }

export function AccountHeader({ accountId, account }: Props) {
  const negative = account ? account.balance.minorUnits < 0 : false
  // The same switch as on the accounts page: hidden there, hidden here.
  const balances = useBalanceVisibility()

  return (
    <div className={styles.header}>
      {account && (
        // Bank name on the left, the eye in the card's top-right corner.
        <div className={styles.top}>
          <span className={styles.meta}>{account.bankName}</span>
          <PrivacyToggle shown={balances.shown} onToggle={balances.toggle} />
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.details}>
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
              <div className={styles.balance}>
                <span className={styles.label}>Balance</span>
                <MaskedMoney
                  money={account.balance}
                  hidden={!balances.shown}
                  className={`${styles.amount} ${balances.shown && negative ? styles.negative : ''}`}
                />
              </div>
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
    </div>
  )
}
