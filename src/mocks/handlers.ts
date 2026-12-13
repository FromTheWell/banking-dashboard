import { delay, http, HttpResponse } from 'msw'
import { accounts, transactions } from './data'
import type { Payment, PaymentRequest } from '../api/schemas'
import {
  SORT_OPTIONS,
  DEFAULT_SORT,
  type SortOption,
} from '../api/transactions'

// Simulated network latency, skipped under Vitest so tests stay fast.
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

let db = structuredClone({ accounts, transactions })
let processedPayments = new Map<string, Payment>()

export function resetDb() {
  db = structuredClone({ accounts, transactions })
  processedPayments = new Map()
}

export const handlers = [
  http.get('/api/accounts', async () => {
    await delay(LATENCY_MS)
    return HttpResponse.json(db.accounts)
  }),

  http.get(
    '/api/accounts/:accountId/transactions',
    async ({ params, request }) => {
      await delay(LATENCY_MS)

      const { accountId } = params

      if (!db.accounts.some((a) => a.id === accountId)) {
        return HttpResponse.json({ code: 'account_not_found' }, { status: 404 })
      }

      const url = new URL(request.url)
      const q = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
      const category = url.searchParams.get('category')
      const sortParam = url.searchParams.get('sort')
      const sort: SortOption = SORT_OPTIONS.includes(sortParam as SortOption)
        ? (sortParam as SortOption)
        : DEFAULT_SORT

      let result = db.transactions.filter((t) => t.accountId === accountId)
      if (q)
        result = result.filter((t) => t.description.toLowerCase().includes(q))
      if (category) result = result.filter((t) => t.category === category)

      const [field, dir] = sort.split('_')
      result = [...result].sort((a, b) => {
        const diff =
          field === 'amount'
            ? a.amount.minorUnits - b.amount.minorUnits
            : a.date.localeCompare(b.date)
        return dir === 'asc' ? diff : -diff
      })

      return HttpResponse.json(result)
    },
  ),

  http.get(
    '/api/accounts/:accountId/transactions/:transactionId',
    async ({ params }) => {
      await delay(LATENCY_MS)

      const { accountId, transactionId } = params
      if (!db.accounts.some((a) => a.id === accountId)) {
        return HttpResponse.json({ code: 'account_not_found' }, { status: 404 })
      }

      const transaction = db.transactions.find(
        (t) => t.id === transactionId && t.accountId === accountId,
      )
      if (!transaction) {
        return HttpResponse.json(
          { code: 'transaction_not_found' },
          { status: 404 },
        )
      }
      return HttpResponse.json(transaction)
    },
  ),

  http.post('/api/payments', async ({ request }) => {
    await delay(LATENCY_MS)

    const key = request.headers.get('Idempotency-Key')
    if (!key) {
      return HttpResponse.json(
        { code: 'missing_idempotency_key' },
        { status: 400 },
      )
    }

    // Same key = same payment: return the original result instead of charging twice.
    const existing = processedPayments.get(key)
    if (existing) return HttpResponse.json(existing)

    const body = (await request.json()) as PaymentRequest
    const account = db.accounts.find((a) => a.id === body.fromAccountId)

    if (!account) {
      return HttpResponse.json({ code: 'account_not_found' }, { status: 404 })
    }
    if (account.balance.currency !== body.amount.currency) {
      return HttpResponse.json({ code: 'currency_mismatch' }, { status: 422 })
    }
    if (
      account.type !== 'credit' &&
      account.balance.minorUnits < body.amount.minorUnits
    ) {
      return HttpResponse.json({ code: 'insufficient_funds' }, { status: 422 })
    }

    account.balance.minorUnits -= body.amount.minorUnits
    db.transactions.unshift({
      id: `txn-${crypto.randomUUID()}`,
      accountId: account.id,
      date: new Date().toISOString(),
      description: body.payeeName,
      category: 'other',
      amount: {
        minorUnits: -body.amount.minorUnits,
        currency: body.amount.currency,
      },
      counterpartyIban: body.payeeIban,
      // The reference is optional: no empty string in the transaction.
      ...(body.reference && { reference: body.reference }),
    })

    // The mock settles every payment instantly. A real bank answers 'pending'
    // first and settles later; the client then shows the pending result.
    const payment: Payment = {
      id: `pay-${crypto.randomUUID()}`,
      status: 'completed',
      createdAt: new Date().toISOString(),
    }
    processedPayments.set(key, payment)

    return HttpResponse.json(payment, { status: 201 })
  }),
]
