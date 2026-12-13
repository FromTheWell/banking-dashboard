import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Account, Payment, PaymentRequest } from '../../api/schemas'
import { useAccounts } from '../accounts/useAccounts'
import { PaymentForm } from './PaymentForm'
import { PaymentResult } from './PaymentResult'
import { PaymentReview } from './PaymentReview'
import { PaymentSteps } from './PaymentSteps'
import { EMPTY_PAYMENT_FORM, type PaymentFormValues } from './paymentFormSchema'
import { useCreatePayment } from './useCreatePayment'
import styles from './PaymentPage.module.scss'

export type PaymentDraft = {
  request: PaymentRequest
  account: Account
  idempotencyKey: string
}

type Step =
  | { name: 'form' }
  | { name: 'review'; draft: PaymentDraft }
  | { name: 'done'; draft: PaymentDraft; payment: Payment }

export function PaymentPage() {
  const [params] = useSearchParams()
  const accountsQuery = useAccounts()
  const mutation = useCreatePayment()

  const [step, setStep] = useState<Step>({ name: 'form' })
  // Kept here, not in the form, so "Edit details" restores what the user typed.
  const [values, setValues] = useState<PaymentFormValues>(() => ({
    ...EMPTY_PAYMENT_FORM,
    fromAccountId: params.get('from') ?? '',
  }))

  if (accountsQuery.isPending)
    return (
      <main>
        <p role="status">Loading…</p>
      </main>
    )
  if (accountsQuery.isError) {
    return (
      <main role="alert">
        <p>We couldn't load your accounts.</p>
        <button type="button" onClick={() => accountsQuery.refetch()}>
          Try again
        </button>
      </main>
    )
  }

  const goToReview = (request: PaymentRequest, account: Account) => {
    mutation.reset()
    // A new key per review: retries of the same confirmation reuse it.
    setStep({
      name: 'review',
      draft: { request, account, idempotencyKey: crypto.randomUUID() },
    })
  }

  const confirm = (draft: PaymentDraft) => {
    mutation.mutate(
      { request: draft.request, idempotencyKey: draft.idempotencyKey },
      { onSuccess: (payment) => setStep({ name: 'done', draft, payment }) },
    )
  }

  // Back to the account the user came from, or to the list if there is none.
  const fromAccount = accountsQuery.data.find(
    (a) => a.id === params.get('from'),
  )

  return (
    <main>
      {fromAccount ? (
        <Link to={`/accounts/${fromAccount.id}`} className={styles.back}>
          ← Back to {fromAccount.name}
        </Link>
      ) : (
        <Link to="/" className={styles.back}>
          ← Back to accounts
        </Link>
      )}
      <h1>Make a payment</h1>

      <div className={styles.card}>
        <PaymentSteps current={step.name} />

        {step.name === 'form' && (
          <PaymentForm
            accounts={accountsQuery.data}
            values={values}
            onChange={setValues}
            onSubmit={goToReview}
          />
        )}

        {step.name === 'review' && (
          <PaymentReview
            draft={step.draft}
            isSubmitting={mutation.isPending}
            error={mutation.error}
            onEdit={() => setStep({ name: 'form' })}
            onConfirm={() => confirm(step.draft)}
          />
        )}

        {step.name === 'done' && (
          <PaymentResult
            draft={step.draft}
            payment={step.payment}
            onNewPayment={() => {
              setValues({
                ...EMPTY_PAYMENT_FORM,
                fromAccountId: step.draft.account.id,
              })
              setStep({ name: 'form' })
            }}
          />
        )}
      </div>
    </main>
  )
}
