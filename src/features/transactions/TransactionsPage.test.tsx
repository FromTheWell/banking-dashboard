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

/** Transaction rows: skips the header row and the day heading rows. */
function transactionRows() {
  return within(screen.getByRole('table'))
    .getAllByRole('row')
    .filter((row) => within(row).queryAllByRole('cell').length > 0)
}

/** Descriptions of the transactions, in display order. */
function rowDescriptions() {
  // Found by header, because the Date column is only there when not grouped by day.
  const column = within(screen.getByRole('table'))
    .getAllByRole('columnheader')
    .findIndex((h) => h.textContent === 'Description')
  return transactionRows().map(
    (row) => within(row).getAllByRole('cell')[column].textContent,
  )
}

/** Machine-readable days of the day headings, in display order. */
function dayHeadingDates() {
  return within(screen.getByRole('table'))
    .getAllByRole('rowheader')
    .map((h) => h.querySelector('time')?.getAttribute('datetime'))
}

describe('TransactionsPage', () => {
  it('shows a loading state while transactions are fetched', () => {
    renderApp('/accounts/acc-001')
    expect(screen.getByRole('status')).toHaveTextContent(
      /loading transactions/i,
    )
  })

  it('lists the account transactions by day, newest first, under the account name', async () => {
    renderApp('/accounts/acc-001')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Current Account' }),
    ).toBeInTheDocument()
    await screen.findByRole('table')
    expect(transactionRows()).toHaveLength(ACC_001_COUNT)
    expect(rowDescriptions()[0]).toBe('Peak Fitness Membership')

    // "YYYY-MM-DD" strings sort the same way as the days they represent.
    const days = dayHeadingDates()
    expect(days.length).toBeGreaterThan(1)
    expect(days).toEqual([...days].sort().reverse())
  })

  it('lists the transactions without day headings when sorted by amount', async () => {
    renderApp('/accounts/acc-001?sort=amount_desc')

    await screen.findByRole('table')
    expect(screen.queryAllByRole('rowheader')).toHaveLength(0)
    expect(
      screen.getByRole('columnheader', { name: 'Date' }),
    ).toBeInTheDocument()
    expect(transactionRows()).toHaveLength(ACC_001_COUNT)
  })

  it('shows the account bank, type, masked IBAN and balance above the transactions', async () => {
    const { user } = renderApp('/accounts/acc-001')

    await screen.findByRole('heading', { level: 1, name: 'Current Account' })
    expect(screen.getByText('Aurelian Bank')).toBeInTheDocument()
    expect(screen.getByText('Current · •••• 1234')).toBeInTheDocument()
    expect(screen.queryByText(/ES91/)).not.toBeInTheDocument()

    // Hidden by default, as on the accounts page.
    expect(screen.queryByText('€3,245.67')).not.toBeInTheDocument()
    expect(screen.getByText('Hidden')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show balances' }))
    expect(screen.getByText('€3,245.67')).toBeInTheDocument()
  })

  it('copies the full IBAN while showing it masked', async () => {
    const { user } = renderApp('/accounts/acc-001')
    await screen.findByRole('heading', { level: 1, name: 'Current Account' })

    await user.click(screen.getByRole('button', { name: 'Copy full IBAN' }))

    expect(await navigator.clipboard.readText()).toBe(
      'ES91 0000 0000 0000 0000 1234',
    )
    expect(screen.getByRole('status')).toHaveTextContent('Copied')
    // The page itself still shows only the last 4 characters.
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

    it('reads category and sort from the URL, so a shared link shows the same view', async () => {
      const { user } = renderApp(
        '/accounts/acc-001?category=groceries&sort=amount_asc',
      )

      expect(screen.getByRole('combobox', { name: /category/i })).toHaveValue(
        'groceries',
      )
      expect(screen.getByRole('combobox', { name: /sort by/i })).toHaveValue(
        'amount_asc',
      )
      await user.type(
        screen.getByRole('searchbox', { name: /search/i }),
        'market',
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

    it('ignores a search in the URL', async () => {
      renderApp('/accounts/acc-001?q=metro')

      expect(screen.getByRole('searchbox', { name: /search/i })).toHaveValue('')
      await screen.findByRole('table')
      expect(rowDescriptions()).toHaveLength(ACC_001_COUNT)
    })

    it('keeps the search text out of the URL', async () => {
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')

      await user.selectOptions(
        screen.getByRole('combobox', { name: /category/i }),
        'Transport',
      )
      await user.type(
        screen.getByRole('searchbox', { name: /search/i }),
        'top-up',
      )
      await waitFor(() =>
        expect(rowDescriptions()).toEqual(['City Metro Top-up']),
      )

      // Row links are built from the current URL: they carry the category,
      // so it is there, but not the search.
      const href = screen
        .getByRole('link', { name: 'City Metro Top-up' })
        .getAttribute('href')
      expect(href).toContain('category=transport')
      expect(href).not.toMatch(/top-up|[?&]q=/i)
    })

    it('keeps the search while a transaction is opened and closed', async () => {
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')
      const search = screen.getByRole('searchbox', { name: /search/i })

      await user.type(search, 'metro')
      await waitFor(() => expect(transactionRows()).toHaveLength(2))
      await user.click(screen.getByRole('link', { name: 'City Metro Pass' }))
      const detail = await screen.findByRole('dialog')
      await user.click(within(detail).getByRole('button', { name: 'Close' }))

      // The dialog's close event arrives just after the click, as in browsers.
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
      )
      expect(search).toHaveValue('metro')
      expect(rowDescriptions()).toEqual([
        'City Metro Pass',
        'City Metro Top-up',
      ])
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
      const { user } = renderApp('/accounts/acc-001')
      await screen.findByText('Monthly Salary')
      await user.type(
        screen.getByRole('searchbox', { name: /search/i }),
        'nothing-matches-this',
      )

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
