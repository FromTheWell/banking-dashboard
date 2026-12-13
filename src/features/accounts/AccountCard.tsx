import { Link } from 'react-router-dom'
import type { Account } from '../../api/schemas'
import { ACCOUNT_TYPE_LABELS } from '../../lib/accountTypes'
import { maskIban } from '../../lib/iban'
import { bankColorIndex, bankInitial } from './bankAvatar'
import { MaskedMoney } from '../../components/MaskedMoney'
import styles from './AccountCard.module.scss'

// balanceShown comes from the page's "Show balances" button.
type Props = { account: Account; balanceShown: boolean }

/**
 * The account name is the link, stretched over the whole card so the card is
 * clickable, and the link's name stays short ("Gold Card") instead of reading
 * out the bank, type, IBAN and balance too.
 */
export function AccountCard({ account, balanceShown }: Props) {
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

      <MaskedMoney
        money={account.balance}
        hidden={!balanceShown}
        className={`${styles.balance} ${balanceShown && negative ? styles.negative : ''}`}
      />
    </div>
  )
}
