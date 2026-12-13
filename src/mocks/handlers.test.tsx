import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../testUtils'
import { createHandlers } from './handlers'
import { DEMO_PAYEES, type Scenario } from './scenarios'
import { server } from './server'

type User = ReturnType<typeof renderApp>['user']

/** Runs the mock API as the demo does with ?scenario=<name>. */
function startScenario(scenario: Scenario) {
  // Tests turn the app's retries off, so one failure is enough for 'flaky'.
  server.use(...createHandlers(scenario, { flakyFailures: 1 }))
}

async function payTo(user: User, payee: string) {
  await screen.findByRole('combobox', { name: /from account/i })
  await user.type(screen.getByLabelText('Payee name'), payee)
  await user.type(
    screen.getByLabelText('Payee IBAN'),
    'DE89 3704 0044 0532 0130 00',
  )
  await user.type(screen.getByLabelText('Amount'), '25')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  await user.click(
    await screen.findByRole('button', { name: /confirm and pay/i }),
  )
}

describe('demo scenarios', () => {
  it('error: shows the error state', async () => {
    startScenario('error')
    renderApp('/')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /couldn't load your accounts/i,
    )
  })

  it('flaky: fails, then recovers on "Try again"', async () => {
    startScenario('flaky')
    const { user } = renderApp('/')

    await user.click(
      within(await screen.findByRole('alert')).getByRole('button', {
        name: /try again/i,
      }),
    )

    expect(
      await screen.findByRole('heading', { name: 'Current Account' }),
    ).toBeInTheDocument()
  })

  it('empty: shows the empty states', async () => {
    startScenario('empty')
    renderApp('/')
    expect(
      await screen.findByText(/haven't connected any accounts/i),
    ).toBeInTheDocument()
  })

  it('empty: an account has no transactions', async () => {
    startScenario('empty')
    renderApp('/accounts/acc-001')
    expect(await screen.findByText(/no transactions yet/i)).toBeInTheDocument()
  })

  it('pending: payments are accepted but the balance does not change', async () => {
    startScenario('pending')
    const { user } = renderApp('/payments/new?from=acc-001')

    await payTo(user, 'Acme Ltd')

    expect(
      await screen.findByRole('heading', { name: 'Payment pending' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /back to account/i }))
    await user.click(
      await screen.findByRole('button', { name: 'Show balances' }),
    )
    expect(screen.getByText('€3,245.67')).toBeInTheDocument()
  })
})

describe('demo payees', () => {
  it(`"${DEMO_PAYEES.declined}": the payment fails with a generic message`, async () => {
    const { user } = renderApp('/payments/new?from=acc-001')

    await payTo(user, DEMO_PAYEES.declined)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "The payment couldn't be completed. Please try again.",
    )
  })

  it(`"${DEMO_PAYEES.wrongCurrency}": the currency error`, async () => {
    const { user } = renderApp('/payments/new?from=acc-001')

    await payTo(user, DEMO_PAYEES.wrongCurrency)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "This account can't send payments in this currency.",
    )
  })

  it(`"${DEMO_PAYEES.timeout}": fails once, then goes through on retry`, async () => {
    const { user } = renderApp('/payments/new?from=acc-001')

    await payTo(user, DEMO_PAYEES.timeout)
    await screen.findByRole('alert')
    // Same review, same idempotency key: the retry completes the payment.
    await user.click(screen.getByRole('button', { name: /confirm and pay/i }))

    expect(
      await screen.findByRole('heading', { name: 'Payment sent' }),
    ).toBeInTheDocument()
  })

  it(`"${DEMO_PAYEES.pending}": the payment is pending`, async () => {
    const { user } = renderApp('/payments/new?from=acc-001')

    await payTo(user, DEMO_PAYEES.pending)

    expect(
      await screen.findByRole('heading', { name: 'Payment pending' }),
    ).toBeInTheDocument()
  })
})
