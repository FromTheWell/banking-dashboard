import { z } from 'zod'

/**
 * Demo scenarios, chosen with ?scenario=<name> when the mock API starts in the
 * browser, so the unhappy paths can be seen without a real failing bank.
 * The mocks only run in dev and in the GitHub Pages demo: production builds
 * leave all of this out.
 */
export const ScenarioSchema = z.enum([
  'normal', // as usual
  'slow', // every response takes a few seconds: loading states stay visible
  'error', // data requests fail: error states, after the app's own retries
  'flaky', // each data request fails until "Try again", then succeeds
  'empty', // no accounts and no transactions: empty states
  'pending', // payments are accepted but not settled: "Payment pending"
])
export type Scenario = z.infer<typeof ScenarioSchema>

/** The scenario named in a query string; anything unknown means 'normal'. */
export function scenarioFrom(search: string): Scenario {
  return ScenarioSchema.catch('normal').parse(
    new URLSearchParams(search).get('scenario'),
  )
}

/**
 * Payee names that make a payment fail in a given way, like a payment
 * provider's test cards. They work in every scenario.
 */
export const DEMO_PAYEES = {
  declined: 'Declined Ltd', // the bank refuses it: generic error
  wrongCurrency: 'Wrong Currency Ltd', // the currency error message
  timeout: 'Timeout Ltd', // the first attempt fails; retrying the same payment succeeds
  pending: 'Pending Ltd', // accepted but not settled
} as const
export type DemoPayee = keyof typeof DEMO_PAYEES

/** Which demo payee a name is, ignoring case and outer spaces. */
export function demoPayeeFrom(payeeName: string): DemoPayee | undefined {
  const name = payeeName.trim().toLowerCase()
  const entries = Object.entries(DEMO_PAYEES) as [DemoPayee, string][]
  return entries.find(([, demoName]) => demoName.toLowerCase() === name)?.[0]
}
