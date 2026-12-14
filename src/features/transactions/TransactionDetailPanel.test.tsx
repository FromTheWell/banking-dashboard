import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '../../mocks/server'
import { renderApp } from '../../testUtils'
import { formatDateTime } from './formatDateTime'

const DETAIL_URL = '/api/accounts/:accountId/transactions/:transactionId'

type User = ReturnType<typeof renderApp>['user']

async function openFromList(user: User, description: string) {
  await user.click(await screen.findByRole('link', { name: description }))
  return screen.findByRole('dialog', { name: description })
}

describe('Transaction detail', () => {
  it('opens from the list with the amount, date, IBAN and reference', async () => {
    const { user } = renderApp('/accounts/acc-001')

    const detail = await openFromList(user, 'Monthly Salary')

    expect(within(detail).getByText('+€2,800.00')).toBeInTheDocument()
    // The expected text depends on the time zone the tests run in.
    const date = within(detail).getByText(
      formatDateTime(new Date('2026-12-01T09:00:00Z')),
    )
    expect(date).toHaveAttribute('datetime', '2026-12-01T09:00:00Z')
    // Incoming: the IBAN is the account the money came from, shown in full.
    expect(within(detail).getByText('From account')).toBeInTheDocument()
    expect(
      within(detail).getByText('ES21 0000 0000 0000 0000 4821'),
    ).toBeInTheDocument()
    expect(within(detail).getByText('Salary December 2026')).toBeInTheDocument()
  })

  it('labels the IBAN of an outgoing transfer as the account paid', async () => {
    const { user } = renderApp('/accounts/acc-001')

    const detail = await openFromList(user, 'Riverside Lettings Rent')

    expect(within(detail).getByText('-€850.00')).toBeInTheDocument()
    expect(within(detail).getByText('To account')).toBeInTheDocument()
  })

  it('shows no IBAN for a card payment, and says there is no reference', async () => {
    const { user } = renderApp('/accounts/acc-001')

    const detail = await openFromList(user, 'Northwind Apparel')

    expect(within(detail).queryByText(/account$/)).not.toBeInTheDocument()
    expect(
      within(detail).queryByRole('button', { name: 'Copy IBAN' }),
    ).not.toBeInTheDocument()
    expect(within(detail).getByText('No reference')).toBeInTheDocument()
  })

  it('copies the IBAN and says so', async () => {
    const { user } = renderApp('/accounts/acc-001')
    const detail = await openFromList(user, 'Monthly Salary')

    await user.click(within(detail).getByRole('button', { name: 'Copy IBAN' }))

    expect(await navigator.clipboard.readText()).toBe(
      'ES21 0000 0000 0000 0000 4821',
    )
    expect(within(detail).getByRole('status')).toHaveTextContent('Copied')
  })

  it('says when the IBAN could not be copied', async () => {
    const { user } = renderApp('/accounts/acc-001')
    const detail = await openFromList(user, 'Monthly Salary')
    // The browser can refuse, e.g. without clipboard permission.
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(
      new Error('denied'),
    )

    await user.click(within(detail).getByRole('button', { name: 'Copy IBAN' }))

    expect(within(detail).getByRole('status')).toHaveTextContent(
      "Couldn't copy",
    )
  })

  it('closes with the close button and leaves the list as it was', async () => {
    const { user } = renderApp('/accounts/acc-001?category=salary')
    const detail = await openFromList(user, 'Monthly Salary')

    await user.click(within(detail).getByRole('button', { name: 'Close' }))

    // The dialog's close event arrives just after the click, as in browsers.
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    expect(screen.getByRole('combobox', { name: /category/i })).toHaveValue(
      'salary',
    )
    expect(
      screen.getByRole('link', { name: 'Monthly Salary' }),
    ).toBeInTheDocument()
  })

  it('closes on Escape', async () => {
    const { user } = renderApp('/accounts/acc-001')
    const detail = await openFromList(user, 'Monthly Salary')

    // Browsers fire "cancel" on Escape; jsdom doesn't, so fire it here.
    fireEvent(detail, new Event('cancel', { cancelable: true }))

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    expect(
      screen.getByRole('link', { name: 'Monthly Salary' }),
    ).toBeInTheDocument()
  })

  describe('opened from a link', () => {
    it('loads the transaction, then shows it', async () => {
      renderApp('/accounts/acc-001?transaction=txn-014')

      expect(screen.getByText('Loading transaction…')).toBeInTheDocument()
      const detail = await screen.findByRole('dialog', {
        name: 'Riverside Lettings Rent',
      })
      expect(
        within(detail).getByText('Rent December flat 3B'),
      ).toBeInTheDocument()
    })

    it('closes to the list, without leaving the page', async () => {
      const { user } = renderApp('/accounts/acc-001?transaction=txn-014')
      const detail = await screen.findByRole('dialog', {
        name: 'Riverside Lettings Rent',
      })

      await user.click(within(detail).getByRole('button', { name: 'Close' }))

      // The dialog's close event arrives just after the click, as in browsers.
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
      )
      expect(
        await screen.findByRole('heading', {
          level: 1,
          name: 'Current Account',
        }),
      ).toBeInTheDocument()
    })

    it('says when the transaction is not on this account', async () => {
      // txn-007 exists, but belongs to another account.
      renderApp('/accounts/acc-001?transaction=txn-007')

      const detail = await screen.findByRole('dialog', {
        name: 'Transaction details',
      })
      expect(
        await within(detail).findByText("We couldn't find this transaction."),
      ).toBeInTheDocument()
      expect(within(detail).queryByRole('alert')).not.toBeInTheDocument()
    })

    it('shows an error without technical details, and recovers on retry', async () => {
      server.use(
        http.get(DETAIL_URL, () => HttpResponse.json({}, { status: 500 }), {
          once: true,
        }),
      )
      const { user } = renderApp('/accounts/acc-001?transaction=txn-014')

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent("We couldn't load this transaction.")
      expect(alert).not.toHaveTextContent(/500/)

      await user.click(
        within(alert).getByRole('button', { name: /try again/i }),
      )

      expect(
        await screen.findByRole('dialog', { name: 'Riverside Lettings Rent' }),
      ).toBeInTheDocument()
    })
  })
})
