import { apiPost } from './client'
import { PaymentSchema, type PaymentRequest } from './schemas'

export const createPayment = (
  request: PaymentRequest,
  idempotencyKey: string,
) =>
  apiPost('/payments', request, PaymentSchema, {
    'Idempotency-Key': idempotencyKey,
  })
