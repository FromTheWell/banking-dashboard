import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Account } from '../../api/schemas'
import { ACCOUNT_TYPE_LABELS } from '../../lib/accountTypes'
import { maskIban } from '../../lib/iban'
import { bankColorIndex, bankInitial } from './bankAvatar'
import { MaskedMoney } from './MaskedMoney'
import { PrivacyToggle } from './PrivacyToggle'
import styles from './AccountCard.module.scss'

type Props = { account: Account }

/**
 * The account name is the link, stretched over the whole card so the card is
 * clickable. The card can't be one big link: the eye button inside it would be
 * a button inside a link, which is invalid HTML and confusing for screen readers.
 */
export function AccountCard({ account }: Props) {
  // Hidden by default, for privacy on a shared or visible screen.
  const [balanceShown, setBalanceShown] = useState(false)
  const negative = account.balance.minorUnits < 0

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span
          aria-hidden="true" // the bank name beside it says the same
          className={`${styles.avatar} ${styles[`bank${bankColorIndex(account.bankName)}`]}`}
        >
          {bankInitial(account.bankName)}
        </span>
        <span className={styles.bank}>{account.bankName}</span>
        <span className={styles.type}>{ACCOUNT_TYPE_LABELS[account.type]}</span>
      </div>

      <h2 className={styles.name}>
        <Link to={`/accounts/${account.id}`} className={styles.link}>
          {account.name}
        </Link>
      </h2>
      <span className={styles.iban}>{maskIban(account.iban)}</span>

      <div className={styles.bottom}>
        <MaskedMoney
          money={account.balance}
          hidden={!balanceShown}
          className={`${styles.balance} ${balanceShown && negative ? styles.negative : ''}`}
        />
        <PrivacyToggle
          shown={balanceShown}
          onToggle={() => setBalanceShown((shown) => !shown)}
          subject={`${account.name} balance`}
        />
      </div>
    </div>
  )
}
