import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { Payment } from '../../api/schemas'
import { formatMoney } from '../../lib/money'
import type { PaymentDraft } from './PaymentPage'
import styles from './PaymentResult.module.scss'

type Props = { draft: PaymentDraft; payment: Payment; onNewPayment: () => void }

export function PaymentResult({ draft, payment, onNewPayment }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Move focus to the result so screen reader users hear the outcome.
  useEffect(() => headingRef.current?.focus(), [])

  const amount = formatMoney(draft.request.amount)
  const payee = draft.request.payeeName

  return (
    <section aria-labelledby="result-heading">
      <h2 id="result-heading" ref={headingRef} tabIndex={-1}>
        {payment.status === 'pending' ? 'Payment pending' : 'Payment sent'}
      </h2>
      {payment.status === 'pending' ? (
        // Don't say the money has moved until the bank confirms it.
        <p>
          Your bank is processing your payment of {amount} to {payee}. It can
          take a few minutes to show on your account. Don't pay again: this
          payment is already on its way.
        </p>
      ) : (
        <p>
          You sent {amount} to {payee}.
        </p>
      )}
      <p>
        Payment reference: <code>{payment.id}</code>
      </p>
      <div className={styles.actions}>
        <Link to={`/accounts/${draft.account.id}`} className={styles.back}>
          Back to account
        </Link>
        <button type="button" onClick={onNewPayment}>
          Make another payment
        </button>
      </div>
    </section>
  )
}
