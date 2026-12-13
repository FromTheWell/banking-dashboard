import { ApiError } from '../../api/client'
import { maskIban } from '../../lib/iban'
import { formatMoney } from '../../lib/money'
import type { PaymentDraft } from './PaymentPage'
import styles from './PaymentReview.module.scss'

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'insufficient_funds')
      return "There isn't enough money in this account for this payment."
    if (error.code === 'currency_mismatch')
      return "This account can't send payments in this currency."
  }
  return "The payment couldn't be completed. Please try again."
}

type Props = {
  draft: PaymentDraft
  isSubmitting: boolean
  error: unknown
  onEdit: () => void
  onConfirm: () => void
}

export function PaymentReview({
  draft,
  isSubmitting,
  error,
  onEdit,
  onConfirm,
}: Props) {
  const { request, account } = draft

  return (
    <section aria-labelledby="review-heading">
      <h2 id="review-heading">Check and confirm your payment</h2>

      <dl className={styles.summary}>
        <dt>Amount</dt>
        <dd className={styles.amount}>{formatMoney(request.amount)}</dd>
        <dt>To</dt>
        <dd>
          {request.payeeName} ({maskIban(request.payeeIban)})
        </dd>
        <dt>From</dt>
        <dd>
          {account.name}, {account.bankName} ({maskIban(account.iban)})
        </dd>
        {request.reference && (
          <>
            <dt>Reference</dt>
            <dd>{request.reference}</dd>
          </>
        )}
      </dl>

      <p className={styles.consent}>
        By confirming, you authorise {account.bankName} to send{' '}
        {formatMoney(request.amount)} to {request.payeeName}. In a live open
        banking journey you would now approve this payment in your bank's app.
      </p>

      {error != null && (
        <p role="alert" className={styles.error}>
          {errorMessage(error)}
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" onClick={onEdit} disabled={isSubmitting}>
          Edit details
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Processing…' : 'Confirm and pay'}
        </button>
      </div>
    </section>
  )
}
