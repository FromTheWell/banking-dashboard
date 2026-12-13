import { render, screen, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Transaction } from '../../api/schemas'
import { TransactionTable } from './TransactionTable'

const transactions: Transaction[] = [
  {
    id: 't1',
    accountId: 'a1',
    date: '2026-12-01T12:00:00Z',
    description: 'Salary',
    category: 'salary',
    amount: { minorUnits: 280000, currency: 'EUR' },
  },
  {
    id: 't2',
    accountId: 'a1',
    date: '2026-12-02T12:00:00Z',
    description: 'Groceries',
    category: 'groceries',
    amount: { minorUnits: -6432, currency: 'EUR' },
  },
]

// Each description is a link that opens the detail, so rows need a router.
const renderTable = (ui: ReactElement) => render(ui, { wrapper: MemoryRouter })

describe('TransactionTable', () => {
  it('renders one row per transaction under the column headers', () => {
    renderTable(<TransactionTable transactions={transactions} />)

    const table = screen.getByRole('table', { name: 'Transactions' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Date', 'Description', 'Category', 'Amount'])
    // +1 for the header row.
    expect(within(table).getAllByRole('row')).toHaveLength(
      transactions.length + 1,
    )
  })

  it('marks incoming amounts with a plus sign and outgoing ones with a minus sign', () => {
    renderTable(<TransactionTable transactions={transactions} />)

    expect(screen.getByRole('cell', { name: '+€2,800.00' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '-€64.32' })).toBeInTheDocument()
  })

  it('shows categories with their display labels', () => {
    renderTable(<TransactionTable transactions={transactions} />)

    const [, ...bodyRows] = screen.getAllByRole('row')
    expect(
      bodyRows.map((row) => within(row).getAllByRole('cell')[2].textContent),
    ).toEqual(['Salary', 'Groceries'])
  })

  it('shows a readable date with a machine-readable datetime', () => {
    renderTable(<TransactionTable transactions={transactions} />)

    const date = screen.getByText('01 Dec 2026')
    expect(date.tagName).toBe('TIME')
    expect(date).toHaveAttribute('datetime', '2026-12-01T12:00:00Z')
  })

  it('flags the table as busy while new results load', () => {
    renderTable(<TransactionTable transactions={transactions} isUpdating />)
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')
  })

  describe('grouped by date', () => {
    // Local dates, so the tests pass in any time zone.
    const at = (day: number, hour: number) =>
      new Date(2026, 11, day, hour).toISOString()
    const recent: Transaction[] = [
      {
        ...transactions[1],
        id: 'today-1',
        date: at(13, 9),
        description: 'Coffee',
      },
      {
        ...transactions[1],
        id: 'today-2',
        date: at(13, 8),
        description: 'Bus',
      },
      {
        ...transactions[1],
        id: 'yday',
        date: at(12, 18),
        description: 'Dinner',
      },
      {
        ...transactions[0],
        id: 'older',
        date: at(1, 12),
        description: 'Payday',
      },
    ]

    beforeEach(() => {
      // Fake only the clock: "today" is 13 December 2026.
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(2026, 11, 13, 10))
    })
    afterEach(() => {
      vi.useRealTimers()
    })

    it('puts the rows of each day under a day heading', () => {
      renderTable(<TransactionTable transactions={recent} groupByDate />)

      const headings = screen.getAllByRole('rowheader')
      expect(headings.map((h) => h.textContent)).toEqual([
        'Today',
        'Yesterday',
        '1 December',
      ])
      expect(within(headings[0]).getByText('Today')).toHaveAttribute(
        'datetime',
        '2026-12-13',
      )

      // Each day is its own row group, with its transactions inside.
      const [today, yesterday, older] = screen.getAllByRole('rowgroup').slice(1) // skip the header
      expect(within(today).getByText('Coffee')).toBeInTheDocument()
      expect(within(today).getByText('Bus')).toBeInTheDocument()
      expect(within(yesterday).getByText('Dinner')).toBeInTheDocument()
      expect(within(older).getByText('Payday')).toBeInTheDocument()
    })

    it('drops the Date column, since the day heading says it', () => {
      renderTable(<TransactionTable transactions={recent} groupByDate />)

      expect(
        screen.getAllByRole('columnheader').map((h) => h.textContent),
      ).toEqual(['Description', 'Category', 'Amount'])
    })
  })
})
