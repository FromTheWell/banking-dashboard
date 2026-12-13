import { delay, http, HttpResponse } from 'msw'
import { accounts, transactions } from './data'
import { demoPayeeFrom, type Scenario } from './scenarios'
import type { Payment, PaymentRequest } from '../api/schemas'
import { MAX_RETRIES } from '../api/queryClient'
import {
  SORT_OPTIONS,
  DEFAULT_SORT,
  type SortOption,
} from '../api/transactions'

// Simulated network latency, skipped under Vitest so tests stay fast.
const IS_TEST = import.meta.env.MODE === 'test'
const LATENCY_MS = IS_TEST ? 0 : 400
const SLOW_LATENCY_MS = IS_TEST ? 0 : 3000

let db = structuredClone({ accounts, transactions })
let processedPayments = new Map<string, Payment>()

export function resetDb() {
  db = structuredClone({ accounts, transactions })
  processedPayments = new Map()
}

type Options = {
  /**
   * How many times each data request fails in the 'flaky' scenario before it
   * succeeds. By default one more than the app retries on its own, so the
   * error state shows and "Try again" is what recovers. Tests, which turn
   * retries off, pass 1.
   */
  flakyFailures?: number
}

export function createHandlers(
  scenario: Scenario = 'normal',
  { flakyFailures = 1 + MAX_RETRIES }: Options = {},
) {
  const latency = () =>
    delay(scenario === 'slow' ? SLOW_LATENCY_MS : LATENCY_MS)

  // 'flaky': failures so far, per endpoint path. Filters don't count as a new
  // endpoint, so a search after recovering doesn't fail again.
  const flakyCounts = new Map<string, number>()
  // The latest request per path. In dev, StrictMode mounts each page twice:
  // the first request is cancelled at once and a second one sent. MSW doesn't
  // pass the cancellation on, so a request overtaken by a newer one for the
  // same path is treated as cancelled, and doesn't count as a failure.
  const latestRequest = new Map<string, number>()
  let requestCount = 0

  /**
   * Waits like a network, then gives the scenario's failure for a data
   * request, or undefined to answer normally.
   */
  const scenarioResponse = async (request: Request) => {
    const path = new URL(request.url).pathname
    const requestId = ++requestCount
    latestRequest.set(path, requestId)
    await latency()

    const serverError = () =>
      HttpResponse.json({ code: 'server_error' }, { status: 500 })
    if (scenario === 'error') return serverError()
    if (scenario === 'flaky') {
      if (latestRequest.get(path) !== requestId) return serverError() // overtaken: nobody sees it
      const failures = flakyCounts.get(path) ?? 0
      if (failures < flakyFailures) {
        flakyCounts.set(path, failures + 1)
        return serverError()
      }
    }
    return undefined
  }

  // 'Timeout Ltd': payments (by idempotency key) whose first attempt failed.
  const timedOutOnce = new Set<string>()

  return [
    http.get('/api/accounts', async ({ request }) => {
      const failure = await scenarioResponse(request)
      if (failure) return failure

      return HttpResponse.json(scenario === 'empty' ? [] : db.accounts)
    }),

    http.get(
      '/api/accounts/:accountId/transactions',
      async ({ params, request }) => {
        const failure = await scenarioResponse(request)
        if (failure) return failure

        const { accountId } = params

        if (!db.accounts.some((a) => a.id === accountId)) {
          return HttpResponse.json(
            { code: 'account_not_found' },
            { status: 404 },
          )
        }
        if (scenario === 'empty') return HttpResponse.json([])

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
      async ({ params, request }) => {
        const failure = await scenarioResponse(request)
        if (failure) return failure

        const { accountId, transactionId } = params
        if (!db.accounts.some((a) => a.id === accountId)) {
          return HttpResponse.json(
            { code: 'account_not_found' },
            { status: 404 },
          )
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
      await latency()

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
      const demoPayee = demoPayeeFrom(body.payeeName)

      if (!account) {
        return HttpResponse.json({ code: 'account_not_found' }, { status: 404 })
      }
      if (demoPayee === 'declined') {
        return HttpResponse.json({ code: 'payment_declined' }, { status: 422 })
      }
      if (
        demoPayee === 'wrongCurrency' ||
        account.balance.currency !== body.amount.currency
      ) {
        return HttpResponse.json({ code: 'currency_mismatch' }, { status: 422 })
      }
      if (demoPayee === 'timeout' && !timedOutOnce.has(key)) {
        // As if the bank timed out. Retrying with the same key goes through.
        timedOutOnce.add(key)
        return HttpResponse.json({ code: 'bank_timeout' }, { status: 504 })
      }
      if (
        account.type !== 'credit' &&
        account.balance.minorUnits < body.amount.minorUnits
      ) {
        return HttpResponse.json(
          { code: 'insufficient_funds' },
          { status: 422 },
        )
      }

      // Pending: accepted, but no money has moved yet, so the balance and
      // the transactions stay as they are (see docs/DECISIONS.md).
      if (scenario === 'pending' || demoPayee === 'pending') {
        const payment: Payment = {
          id: `pay-${crypto.randomUUID()}`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
        processedPayments.set(key, payment)
        return HttpResponse.json(payment, { status: 202 })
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

      // The mock settles a payment instantly unless a scenario or demo payee
      // says otherwise. A real bank answers 'pending' first and settles later.
      const payment: Payment = {
        id: `pay-${crypto.randomUUID()}`,
        status: 'completed',
        createdAt: new Date().toISOString(),
      }
      processedPayments.set(key, payment)

      return HttpResponse.json(payment, { status: 201 })
    }),
  ]
}

// The normal API, used by the test server; the browser picks its scenario.
export const handlers = createHandlers()
