import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { accounts } from '../../mocks/data'
import { server } from '../../mocks/server'
import { renderApp } from '../../testUtils'

describe('AccountsPage', () => {
  it('shows a loading state while accounts are fetched', () => {
    renderApp('/')
    expect(screen.getByRole('status')).toHaveTextContent(/loading accounts/i)
  })

  it('lists every account, with its balance hidden until revealed', async () => {
    const { user } = renderApp('/')

    const items = await screen.findAllByRole('listitem')
    expect(items).toHaveLength(accounts.length)
    expect(
      screen.getByRole('heading', { name: 'Current Account' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('€3,245.67')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Show Current Account balance' }),
    )

    expect(screen.getByText('€3,245.67')).toBeInTheDocument()
    // Only that card: the others stay hidden.
    expect(
      screen.getByRole('button', { name: 'Show Savings Account balance' }),
    ).toBeInTheDocument()
  })

  it('shows the total balance per currency, with credit card debt subtracted', async () => {
    const { user } = renderApp('/')

    const totals = await screen.findByRole('region', { name: 'Total balance' })
    expect(totals).not.toHaveTextContent('15,703.52')
    await user.click(
      within(totals).getByRole('button', { name: 'Show total balance' }),
    )

    // EUR: 3,245.67 + 12,890.00 - 432.15 (credit card).
    expect(within(totals).getByText('€15,703.52')).toBeInTheDocument()
    expect(within(totals).getByText('US$1,520.40')).toBeInTheDocument()
    expect(within(totals).getByText('£2,310.55')).toBeInTheDocument()
  })

  it('shows an empty state when no accounts are connected', async () => {
    server.use(http.get('/api/accounts', () => HttpResponse.json([])))
    renderApp('/')

    expect(
      await screen.findByText(/haven't connected any accounts/i),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Total balance' }),
    ).not.toBeInTheDocument()
  })

  it('shows an error without technical details, and recovers on retry', async () => {
    server.use(
      http.get(
        '/api/accounts',
        () => HttpResponse.json({ error: 'boom' }, { status: 500 }),
        { once: true },
      ),
    )
    const { user } = renderApp('/')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/couldn't load your accounts/i)
    expect(alert).not.toHaveTextContent(/500|boom/)

    await user.click(screen.getByRole('button', { name: /try again/i }))

    expect(
      await screen.findByRole('heading', { name: 'Current Account' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('opens the transactions of an account when its card is clicked', async () => {
    const { user } = renderApp('/')

    await user.click(
      await screen.findByRole('link', { name: /savings account/i }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Savings Account' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Transfer from Current Account'),
    ).toBeInTheDocument()
  })
})
