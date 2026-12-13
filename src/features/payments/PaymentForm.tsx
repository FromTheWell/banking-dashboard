import { useState, type FormEvent } from 'react'
import type { Account, PaymentRequest } from '../../api/schemas'
import { maskIban } from '../../lib/iban'
import { formatMoney } from '../../lib/money'
import { PaymentFormSchema, type PaymentFormValues } from './paymentFormSchema'
import styles from './PaymentForm.module.scss'

type Errors = Partial<Record<keyof PaymentFormValues, string>>

type Props = {
  accounts: Account[]
  values: PaymentFormValues
  onChange: (values: PaymentFormValues) => void
  onSubmit: (request: PaymentRequest, account: Account) => void
}

export function PaymentForm({ accounts, values, onChange, onSubmit }: Props) {
  const [errors, setErrors] = useState<Errors>({})

  const update = (field: keyof PaymentFormValues) => (value: string) =>
    onChange({ ...values, [field]: value })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const result = PaymentFormSchema.safeParse(values)

    if (!result.success) {
      const next: Errors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof PaymentFormValues
        next[field] ??= issue.message
      }
      setErrors(next)
      // Move focus to the first invalid field for keyboard and screen reader users.
      const firstInvalid = Object.keys(next)[0]
      document.getElementById(`payment-${firstInvalid}`)?.focus()
      return
    }

    const account = accounts.find((a) => a.id === result.data.fromAccountId)
    if (!account) {
      setErrors({ fromAccountId: 'Choose the account to pay from' })
      return
    }

    setErrors({})
    onSubmit(
      {
        fromAccountId: account.id,
        payeeName: result.data.payeeName,
        payeeIban: result.data.payeeIban,
        reference: result.data.reference,
        amount: {
          minorUnits: result.data.amount,
          currency: account.balance.currency,
        },
      },
      account,
    )
  }

  const field = (name: keyof PaymentFormValues) => ({
    id: `payment-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `payment-${name}-error` : undefined,
  })

  const errorFor = (name: keyof PaymentFormValues) =>
    errors[name] && (
      <p id={`payment-${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    )

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="payment-fromAccountId">From account</label>
        <select
          {...field('fromAccountId')}
          value={values.fromAccountId}
          onChange={(e) => update('fromAccountId')(e.target.value)}
        >
          <option value="">Choose an account</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({maskIban(a.iban)}) – {formatMoney(a.balance)}
            </option>
          ))}
        </select>
        {errorFor('fromAccountId')}
      </div>

      <div className={styles.field}>
        <label htmlFor="payment-payeeName">Payee name</label>
        <input
          {...field('payeeName')}
          autoComplete="off"
          value={values.payeeName}
          onChange={(e) => update('payeeName')(e.target.value)}
        />
        {errorFor('payeeName')}
      </div>

      <div className={styles.field}>
        <label htmlFor="payment-payeeIban">Payee IBAN</label>
        <input
          {...field('payeeIban')}
          autoComplete="off"
          spellCheck={false}
          value={values.payeeIban}
          onChange={(e) => update('payeeIban')(e.target.value)}
        />
        {errorFor('payeeIban')}
      </div>

      <div className={styles.field}>
        <label htmlFor="payment-amount">Amount</label>
        <input
          {...field('amount')}
          inputMode="decimal"
          placeholder="0.00"
          value={values.amount}
          onChange={(e) => update('amount')(e.target.value)}
        />
        {errorFor('amount')}
      </div>

      <div className={styles.field}>
        <label htmlFor="payment-reference">Reference (optional)</label>
        <input
          {...field('reference')}
          maxLength={18}
          value={values.reference}
          onChange={(e) => update('reference')(e.target.value)}
        />
        {errorFor('reference')}
      </div>

      <button type="submit">Continue</button>
    </form>
  )
}
