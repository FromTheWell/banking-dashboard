import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../mocks/server'
import { renderApp } from '../../testUtils'

const PAYMENTS_URL = '/api/payments'

type User = ReturnType<typeof renderApp>['user']

async function fillForm(
  user: User,
  {
    payee = 'Acme Ltd',
    iban = 'DE89 3704 0044 0532 0130 00',
    amount = '25.50',
    reference = 'Rent',
  } = {},
) {
  await user.type(screen.getByLabelText('Payee name'), payee)
  await user.type(screen.getByLabelText('Payee IBAN'), iban)
  await user.type(screen.getByLabelText('Amount'), amount)
  if (reference) await user.type(screen.getByLabelText(/reference/i), reference)
}

/** Records the Idempotency-Key of every payment request, then lets it through to the next handler. */
function recordIdempotencyKeys() {
  const keys: (string | null)[] = []
  server.use(
    http.post(PAYMENTS_URL, ({ request }) => {
      keys.push(request.headers.get('Idempotency-Key'))
    }),
  )
  return keys
}

describe('PaymentPage', () => {
  it('shows a loading state while accounts are fetched', () => {
    renderApp('/payments/new')
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)
  })

  it('shows an error when accounts fail to load, and recovers on retry', async () => {
    server.use(
      http.get('/api/accounts', () => HttpResponse.json({}, { status: 500 }), {
        once: true,
      }),
    )
    const { user } = renderApp('/payments/new')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /couldn't load your accounts/i,
    )

    await user.click(screen.getByRole('button', { name: /try again/i }))

    expect(
      await screen.findByRole('combobox', { name: /from account/i }),
    ).toBeInTheDocument()
  })

  it('preselects the account from the URL', async () => {
    renderApp('/payments/new?from=acc-002')
    expect(
      await screen.findByRole('combobox', { name: /from account/i }),
    ).toHaveValue('acc-002')
  })

  it('links back to the account the payment started from', async () => {
    const { user } = renderApp('/payments/new?from=acc-001')

    await user.click(
      await screen.findByRole('link', { name: /back to current account/i }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Current Account' }),
    ).toBeInTheDocument()
  })

  it('links back to the accounts list when no account is given', async () => {
    renderApp('/payments/new')
    expect(
      await screen.findByRole('link', { name: /back to accounts/i }),
    ).toHaveAttribute('href', '/')
  })

  it('is reachable from an account page', async () => {
    const { user } = renderApp('/accounts/acc-001')

    await user.click(
      await screen.findByRole('link', { name: /make a payment/i }),
    )

    expect(
      await screen.findByRole('combobox', { name: /from account/i }),
    ).toHaveValue('acc-001')
  })

  it('lists accounts with masked IBANs and balances', async () => {
    renderApp('/payments/new')

    expect(
      await screen.findByRole('option', {
        name: 'Current Account (•••• 1234) – €3,245.67',
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: /ES91/ }),
    ).not.toBeInTheDocument()
  })

  describe('validation', () => {
    it('shows every error on submit and focuses the first invalid field', async () => {
      const { user } = renderApp('/payments/new')
      await screen.findByRole('combobox', { name: /from account/i })

      await user.click(screen.getByRole('button', { name: 'Continue' }))

      const account = screen.getByRole('combobox', { name: /from account/i })
      expect(account).toHaveFocus()
      expect(account).toHaveAttribute('aria-invalid', 'true')
      expect(account).toHaveAccessibleDescription(
        'Choose the account to pay from',
      )
      expect(screen.getByLabelText('Payee name')).toHaveAccessibleDescription(
        'Enter the payee name',
      )
      expect(screen.getByLabelText('Payee IBAN')).toHaveAccessibleDescription(
        'Enter a valid IBAN',
      )
      expect(screen.getByLabelText('Amount')).toHaveAccessibleDescription(
        /amount greater than 0/i,
      )
      expect(screen.getByLabelText(/reference/i)).not.toHaveAttribute(
        'aria-invalid',
      )
      expect(
        screen.queryByRole('heading', { name: /check and confirm/i }),
      ).not.toBeInTheDocument()
    })

    it('clears errors once the form is valid', async () => {
      const { user } = renderApp('/payments/new?from=acc-001')
      await screen.findByRole('combobox', { name: /from account/i })

      await user.type(screen.getByLabelText('Amount'), '0')
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      expect(screen.getByLabelText('Payee name')).toHaveFocus()

      await user.clear(screen.getByLabelText('Amount'))
      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Continue' }))

      expect(
        await screen.findByRole('heading', { name: /check and confirm/i }),
      ).toBeInTheDocument()
    })
  })

  it('pays end to end: review, confirm, and see the payment on the account', async () => {
    const { user } = renderApp('/payments/new?from=acc-001')
    await screen.findByRole('combobox', { name: /from account/i })

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    // Review: amount in the account currency, payee IBAN masked.
    expect(
      await screen.findByRole('heading', { name: /check and confirm/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('€25.50', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByText('Acme Ltd (•••• 3000)')).toBeInTheDocument()
    expect(
      screen.getByText('Current Account, Aurelian Bank (•••• 1234)'),
    ).toBeInTheDocument()
    expect(screen.getByText('Rent')).toBeInTheDocument()
    expect(screen.queryByText(/DE89/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /confirm and pay/i }))

    const heading = await screen.findByRole('heading', { name: 'Payment sent' })
    expect(heading).toHaveFocus()
    expect(screen.getByText('You sent €25.50 to Acme Ltd.')).toBeInTheDocument()
    expect(screen.getByText(/^pay-/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /back to account/i }))

    // The new transaction is on the account, with the payee IBAN and reference.
    await user.click(await screen.findByRole('link', { name: 'Acme Ltd' }))
    const detail = await screen.findByRole('dialog', { name: 'Acme Ltd' })
    expect(within(detail).getByText('-€25.50')).toBeInTheDocument()
    expect(
      within(detail).getByText('DE89 3704 0044 0532 0130 00'),
    ).toBeInTheDocument()
    expect(within(detail).getByText('Rent')).toBeInTheDocument()
  })

  it('says the payment is pending, not sent, when the bank has not settled it yet', async () => {
    server.use(
      http.post(PAYMENTS_URL, () =>
        HttpResponse.json(
          {
            id: 'pay-pending-1',
            status: 'pending',
            createdAt: '2026-12-13T10:00:00Z',
          },
          { status: 202 },
        ),
      ),
    )
    const { user } = renderApp('/payments/new?from=acc-001')
    await screen.findByRole('combobox', { name: /from account/i })

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.click(
      await screen.findByRole('button', { name: /confirm and pay/i }),
    )

    const heading = await screen.findByRole('heading', {
      name: 'Payment pending',
    })
    expect(heading).toHaveFocus()
    expect(
      screen.getByText(/processing your payment of €25.50 to Acme Ltd/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(/you sent/i)).not.toBeInTheDocument()
    expect(screen.getByText('pay-pending-1')).toBeInTheDocument()
  })

  it('shows which step of the payment the user is on', async () => {
    const { user } = renderApp('/payments/new?from=acc-001')
    await screen.findByRole('combobox', { name: /from account/i })

    const steps = () =>
      within(screen.getByRole('list', { name: 'Payment steps' })).getAllByRole(
        'listitem',
      )
    const currentStep = () =>
      steps().filter((s) => s.getAttribute('aria-current') === 'step')

    expect(steps()).toHaveLength(3)
    expect(currentStep()).toHaveLength(1)
    expect(currentStep()[0]).toHaveTextContent('Details')

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await screen.findByRole('heading', { name: /check and confirm/i })
    expect(currentStep()[0]).toHaveTextContent('Review')
    expect(steps()[0]).toHaveTextContent('Details (completed)')

    await user.click(screen.getByRole('button', { name: /confirm and pay/i }))
    await screen.findByRole('heading', { name: 'Payment sent' })
    expect(currentStep()[0]).toHaveTextContent('Done')
    expect(steps()[1]).toHaveTextContent('Review (completed)')
  })

  it('omits the reference row when none was given', async () => {
    const { user } = renderApp('/payments/new?from=acc-001')
    await screen.findByRole('combobox', { name: /from account/i })

    await fillForm(user, { reference: '' })
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    await screen.findByRole('heading', { name: /check and confirm/i })
    expect(screen.queryByText('Reference')).not.toBeInTheDocument()
  })

  it('keeps what the user typed when they go back to edit', async () => {
    const { user } = renderApp('/payments/new?from=acc-001')
    await screen.findByRole('combobox', { name: /from account/i })

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.click(
      await screen.findByRole('button', { name: /edit details/i }),
    )

    expect(screen.getByRole('combobox', { name: /from account/i })).toHaveValue(
      'acc-001',
    )
    expect(screen.getByLabelText('Payee name')).toHaveValue('Acme Ltd')
    expect(screen.getByLabelText('Payee IBAN')).toHaveValue(
      'DE89 3704 0044 0532 0130 00',
    )
    expect(screen.getByLabelText('Amount')).toHaveValue('25.50')
    expect(screen.getByLabelText(/reference/i)).toHaveValue('Rent')
  })

  it('starts a fresh form on the same account after a payment', async () => {
    const { user } = renderApp('/payments/new?from=acc-002')
    await screen.findByRole('combobox', { name: /from account/i })

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.click(
      await screen.findByRole('button', { name: /confirm and pay/i }),
    )
    await user.click(
      await screen.findByRole('button', { name: /make another payment/i }),
    )

    expect(screen.getByRole('combobox', { name: /from account/i })).toHaveValue(
      'acc-002',
    )
    expect(screen.getByLabelText('Payee name')).toHaveValue('')
    expect(screen.getByLabelText('Amount')).toHaveValue('')
  })

  describe('errors', () => {
    it('explains insufficient funds without technical details, and stays on review', async () => {
      const { user } = renderApp('/payments/new?from=acc-002')
      await screen.findByRole('combobox', { name: /from account/i })

      // Savings holds €12,890.00.
      await fillForm(user, { amount: '20000' })
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent(
        "There isn't enough money in this account for this payment.",
      )
      expect(alert).not.toHaveTextContent(/422|insufficient_funds/)
      expect(
        screen.getByRole('button', { name: /confirm and pay/i }),
      ).toBeEnabled()
    })

    it('lets a credit account pay beyond its balance', async () => {
      const { user } = renderApp('/payments/new?from=acc-003')
      await screen.findByRole('combobox', { name: /from account/i })

      await fillForm(user, { amount: '100' })
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )

      expect(
        await screen.findByRole('heading', { name: 'Payment sent' }),
      ).toBeInTheDocument()
    })

    it('explains a currency mismatch', async () => {
      server.use(
        http.post(PAYMENTS_URL, () =>
          HttpResponse.json({ code: 'currency_mismatch' }, { status: 422 }),
        ),
      )
      const { user } = renderApp('/payments/new?from=acc-001')
      await screen.findByRole('combobox', { name: /from account/i })

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "This account can't send payments in this currency.",
      )
    })

    it('shows a generic message for unexpected failures, even without a JSON body', async () => {
      server.use(
        http.post(
          PAYMENTS_URL,
          () => new HttpResponse('Bad gateway', { status: 502 }),
        ),
      )
      const { user } = renderApp('/payments/new?from=acc-001')
      await screen.findByRole('combobox', { name: /from account/i })

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent(
        "The payment couldn't be completed. Please try again.",
      )
      expect(alert).not.toHaveTextContent(/502|gateway/i)
    })

    it('clears the previous error when the user edits and continues again', async () => {
      server.use(
        http.post(PAYMENTS_URL, () => HttpResponse.json({}, { status: 500 }), {
          once: true,
        }),
      )
      const { user } = renderApp('/payments/new?from=acc-001')
      await screen.findByRole('combobox', { name: /from account/i })

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )
      await screen.findByRole('alert')

      await user.click(screen.getByRole('button', { name: /edit details/i }))
      await user.click(screen.getByRole('button', { name: 'Continue' }))

      expect(
        await screen.findByRole('heading', { name: /check and confirm/i }),
      ).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('idempotency', () => {
    // server.use() prepends, so the recorder is registered last to see every request first.
    it('reuses the same key when retrying a failed confirmation', async () => {
      server.use(
        http.post(PAYMENTS_URL, () => HttpResponse.json({}, { status: 500 }), {
          once: true,
        }),
      )
      const keys = recordIdempotencyKeys()
      const { user } = renderApp('/payments/new?from=acc-001')
      await screen.findByRole('combobox', { name: /from account/i })

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )
      await screen.findByRole('alert')
      await user.click(screen.getByRole('button', { name: /confirm and pay/i }))

      expect(
        await screen.findByRole('heading', { name: 'Payment sent' }),
      ).toBeInTheDocument()
      expect(keys).toHaveLength(2)
      expect(keys[0]).toMatch(/^[0-9a-f-]{36}$/)
      expect(keys[1]).toBe(keys[0])
    })

    it('uses a new key once the details are edited and reviewed again', async () => {
      server.use(
        http.post(PAYMENTS_URL, () => HttpResponse.json({}, { status: 500 })),
      )
      const keys = recordIdempotencyKeys()
      const { user } = renderApp('/payments/new?from=acc-001')
      await screen.findByRole('combobox', { name: /from account/i })

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )
      await screen.findByRole('alert')

      await user.click(screen.getByRole('button', { name: /edit details/i }))
      await user.click(screen.getByRole('button', { name: 'Continue' }))
      await user.click(
        await screen.findByRole('button', { name: /confirm and pay/i }),
      )
      await screen.findByRole('alert')

      expect(keys).toHaveLength(2)
      expect(keys[1]).not.toBe(keys[0])
    })

    it('does not charge twice for the same key', async () => {
      const request = {
        fromAccountId: 'acc-001',
        payeeName: 'Acme Ltd',
        payeeIban: 'DE89370400440532013000',
        amount: { minorUnits: 1000, currency: 'EUR' },
        reference: '',
      }
      const post = () =>
        fetch(new URL(PAYMENTS_URL, location.origin), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': 'key-1',
          },
          body: JSON.stringify(request),
        })

      const first = await post()
      const second = await post()

      expect(first.status).toBe(201)
      expect(second.status).toBe(200)
      expect(await second.json()).toEqual(await first.json())

      const accounts = await (
        await fetch(new URL('/api/accounts', location.origin))
      ).json()
      expect(
        accounts.find((a: { id: string }) => a.id === 'acc-001').balance
          .minorUnits,
      ).toBe(324567 - 1000)
    })
  })
})
