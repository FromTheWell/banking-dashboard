import { Link } from 'react-router-dom';
import type { Account } from '../../api/schemas';
import { maskIban } from '../../lib/iban';
import { formatMoney } from '../../lib/money';
import styles from './AccountCard.module.scss';

const TYPE_LABELS: Record<Account['type'], string> = {
  checking: 'Current',
  savings: 'Savings',
  credit: 'Credit card',
};

type Props = { account: Account };

export function AccountCard({ account }: Props) {
  const negative = account.balance.minorUnits < 0;

  return (
    <Link to={`/accounts/${account.id}`} className={styles.card}>
      <span className={styles.bank}>{account.bankName}</span>
      <h2 className={styles.name}>{account.name}</h2>
      <span className={styles.meta}>
        {TYPE_LABELS[account.type]} · {maskIban(account.iban)}
      </span>
      <span className={`${styles.balance} ${negative ? styles.negative : ''}`}>
        {formatMoney(account.balance)}
      </span>
    </Link>
  );
}