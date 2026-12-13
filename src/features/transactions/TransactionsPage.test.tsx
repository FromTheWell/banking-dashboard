import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { transactions } from '../../mocks/data'
import { server } from '../../mocks/server'
import { renderApp } from '../../testUtils'

const TRANSACTIONS_URL = '/api/accounts/:accountId/transactions'
const ACC_001_COUNT = transactions.filter(
  (t) => t.accountId === 'acc-001',
).length

function bodyRows() {
  const [, ...rows] = within(screen.getByRole('table')).getAllByRole('row')
  return rows
}

/** Descriptions of the body rows, in display order. */
function rowDescriptions() {
  return bodyRows().map(
    (row) => within(row).getAllByRole('cell')[1].textContent,
  )
}

/** Machine-readable dates of the body rows, in display order. */
function rowDates() {
  return bodyRows().map((row) =>
    row.querySelector('time')?.getAttribute('datetime'),
  )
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
    const dates = rowDates()
    expect(dates).toHaveLength(ACC_001_COUNT)
    // ISO 8601 strings in UTC sort the same way as the dates they represent.
    expect(dates).toEqual([...dates].sort().reverse())
    expect(rowDescriptions()[0]).toBe('Peak Fitness Membership')
  })

  it('shows the account bank, type, masked IBAN and balance above the transactions', async () => {
    renderApp('/accounts/acc-001')

    await screen.findByRole('heading', { level: 1, name: 'Current Account' })
    expect(screen.getByText('Aurelian Bank')).toBeInTheDocument()
    expect(screen.getByText('Current · •••• 1234')).toBeInTheDocument()
    expect(screen.getByText('€3,245.67')).toBeInTheDocument()
    expect(screen.queryByText(/ES91/)).not.toBeInTheDocument()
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
        expect(rowDescriptions()).toEqual([
          'City Metro Pass',
          'City Metro Top-up',
        ]),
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
        expect(rowDescriptions()).toEqual([
          'Brightwave Electricity',
          'Orbit Streaming',
          'Stellar Mobile',
          'Riverside Lettings Rent',
        ]),
      )
    })

    it('sorts by amount', async () => {
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')

      await user.selectOptions(
        screen.getByRole('combobox', { name: /sort by/i }),
        'Lowest amount',
      )

      // Largest outgoing first, incoming last.
      await waitFor(() =>
        expect(rowDescriptions().slice(0, 2)).toEqual([
          'Riverside Lettings Rent',
          'Northwind Apparel',
        ]),
      )
      expect(rowDescriptions().slice(-2)).toEqual([
        'Northwind Apparel Refund',
        'Monthly Salary',
      ])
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
      // "Market Street Parking" matches the search but isn't groceries.
      await waitFor(() =>
        expect(rowDescriptions()).toEqual([
          'Green Basket Market',
          'Green Basket Market',
          'Green Basket Market',
          'Fresh Fields Market',
        ]),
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
      expect(rowDescriptions()).toHaveLength(ACC_001_COUNT)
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
