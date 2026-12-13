import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../mocks/server'
import { renderApp } from '../../testUtils'

const TRANSACTIONS_URL = '/api/accounts/:accountId/transactions'

/** Descriptions of the body rows, in display order. */
function rowDescriptions() {
  const [, ...bodyRows] = within(screen.getByRole('table')).getAllByRole('row')
  return bodyRows.map((row) => within(row).getAllByRole('cell')[1].textContent)
}

describe('TransactionsPage', () => {
  it('shows a loading state while transactions are fetched', () => {
    renderApp('/accounts/acc-001')
    expect(screen.getByRole('status')).toHaveTextContent(
      /loading transactions/i,
    )
  })

  it('lists the account transactions, newest first, under the account name', async () => {
    renderApp('/accounts/acc-001')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Current Account' }),
    ).toBeInTheDocument()
    await screen.findByRole('table')
    expect(rowDescriptions()).toEqual([
      'Northwind Apparel',
      'Brightwave Electricity',
      'City Metro Pass',
      'Green Basket Market',
      'Monthly Salary',
    ])
  })

  it('links back to the accounts list', async () => {
    const { user } = renderApp('/accounts/acc-001')

    await user.click(screen.getByRole('link', { name: /back to accounts/i }))

    expect(
      await screen.findByRole('heading', { level: 1, name: /your accounts/i }),
    ).toBeInTheDocument()
  })

  it('shows an error without technical details, and recovers on retry', async () => {
    server.use(
      http.get(
        TRANSACTIONS_URL,
        () => HttpResponse.json({ error: 'boom' }, { status: 500 }),
        { once: true },
      ),
    )
    const { user } = renderApp('/accounts/acc-001')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/couldn't load your transactions/i)
    expect(alert).not.toHaveTextContent(/500|boom/)

    await user.click(screen.getByRole('button', { name: /try again/i }))

    expect(await screen.findByText('Monthly Salary')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows a not-found page for an unknown account', async () => {
    renderApp('/accounts/acc-999')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /account not found/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /back to accounts/i }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
  })

  it('shows an empty state without a clear button when the account has no transactions', async () => {
    server.use(http.get(TRANSACTIONS_URL, () => HttpResponse.json([])))
    renderApp('/accounts/acc-001')

    expect(await screen.findByText(/no transactions yet/i)).toBeInTheDocument()
    expect(screen.queryByText(/no transactions match/i)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /clear filters/i }),
    ).not.toBeInTheDocument()
  })

  describe('filters', () => {
    it('searches by description', async () => {
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')

      await user.type(
        screen.getByRole('searchbox', { name: /search/i }),
        'metro',
      )

      // The request is debounced, so wait for the table to update.
      await waitFor(() =>
        expect(rowDescriptions()).toEqual(['City Metro Pass']),
      )
    })

    it('filters by category', async () => {
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')

      await user.selectOptions(
        screen.getByRole('combobox', { name: /category/i }),
        'Bills',
      )

      await waitFor(() =>
        expect(rowDescriptions()).toEqual(['Brightwave Electricity']),
      )
    })

    it('sorts by amount', async () => {
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')

      await user.selectOptions(
        screen.getByRole('combobox', { name: /sort by/i }),
        'Lowest amount',
      )

      await waitFor(() =>
        expect(rowDescriptions()).toEqual([
          'Northwind Apparel',
          'Brightwave Electricity',
          'Green Basket Market',
          'City Metro Pass',
          'Monthly Salary',
        ]),
      )
    })

    it('reads the filters from the URL, so a shared link shows the same view', async () => {
      renderApp('/accounts/acc-001?q=market&category=groceries&sort=amount_asc')

      expect(screen.getByRole('searchbox', { name: /search/i })).toHaveValue(
        'market',
      )
      expect(screen.getByRole('combobox', { name: /category/i })).toHaveValue(
        'groceries',
      )
      expect(screen.getByRole('combobox', { name: /sort by/i })).toHaveValue(
        'amount_asc',
      )
      await waitFor(() =>
        expect(rowDescriptions()).toEqual(['Green Basket Market']),
      )
    })

    it('falls back to defaults for invalid URL values', async () => {
      renderApp('/accounts/acc-001?category=travel&sort=random')

      expect(screen.getByRole('combobox', { name: /category/i })).toHaveValue(
        '',
      )
      expect(screen.getByRole('combobox', { name: /sort by/i })).toHaveValue(
        'date_desc',
      )
      await screen.findByRole('table')
      expect(rowDescriptions()).toHaveLength(5)
    })

    it('offers to clear the filters when nothing matches', async () => {
      const { user } = renderApp('/accounts/acc-001?q=nothing-matches-this')

      expect(
        await screen.findByText(/no transactions match your filters/i),
      ).toBeInTheDocument()
      await user.click(
        await screen.findByRole('button', { name: /clear filters/i }),
      )

      expect(screen.getByRole('searchbox', { name: /search/i })).toHaveValue('')
      expect(await screen.findByText('Monthly Salary')).toBeInTheDocument()
    })
  })
})
