import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPayment } from '../../api/payments'
import type { PaymentRequest } from '../../api/schemas'

type Variables = { request: PaymentRequest; idempotencyKey: string }

export function useCreatePayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request, idempotencyKey }: Variables) =>
      createPayment(request, idempotencyKey),
    onSuccess: (_payment, { request }) => {
      // Balances and the transaction list are now stale: refetch them.
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      queryClient.invalidateQueries({
        queryKey: ['transactions', request.fromAccountId],
      })
    },
  })
}
