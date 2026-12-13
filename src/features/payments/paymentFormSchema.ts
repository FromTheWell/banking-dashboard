import { z } from 'zod'
import { parseAmountToMinor } from '../../lib/money'

export type PaymentFormValues = {
  fromAccountId: string
  payeeName: string
  payeeIban: string
  amount: string
  reference: string
}

export const EMPTY_PAYMENT_FORM: PaymentFormValues = {
  fromAccountId: '',
  payeeName: '',
  payeeIban: '',
  amount: '',
  reference: '',
}

export const PaymentFormSchema = z.object({
  fromAccountId: z.string().min(1, 'Choose the account to pay from'),
  payeeName: z
    .string()
    .trim()
    .min(2, 'Enter the payee name')
    .max(70, 'Use 70 characters or fewer'),
  payeeIban: z
    .string()
    .transform((s) => s.replace(/\s+/g, '').toUpperCase())
    .pipe(
      z.string().regex(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/, 'Enter a valid IBAN'),
    ),
  amount: z.string().transform((s, ctx) => {
    const minor = parseAmountToMinor(s)
    if (minor === null || minor <= 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter an amount greater than 0, e.g. 25.50',
      })
      return z.NEVER
    }
    return minor
  }),
  reference: z.string().trim().max(18, 'Use 18 characters or fewer'),
})

export type PaymentFormOutput = z.output<typeof PaymentFormSchema>
