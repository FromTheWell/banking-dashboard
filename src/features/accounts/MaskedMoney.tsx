import type { Money } from '../../api/schemas'
import { formatMoney } from '../../lib/money'
import styles from './MaskedMoney.module.scss'

// Shown blurred in place of a hidden amount: same currency and a typical
// width, so the layout doesn't jump when the real amount is revealed.
const PLACEHOLDER_MINOR_UNITS = 888888

type Props = { money: Money; hidden: boolean; className?: string }

/**
 * An amount that can be hidden for privacy. While hidden, the real amount is
 * not in the page at all (a blur alone could be read by screen readers,
 * copy-paste or dev tools): a blurred placeholder stands in for it.
 */
export function MaskedMoney({ money, hidden, className = '' }: Props) {
  if (!hidden) return <span className={className}>{formatMoney(money)}</span>

  return (
    <span className={className}>
      <span className="visually-hidden">Hidden</span>
      <span aria-hidden="true" className={styles.blurred}>
        {formatMoney({
          minorUnits: PLACEHOLDER_MINOR_UNITS,
          currency: money.currency,
        })}
      </span>
    </span>
  )
}
