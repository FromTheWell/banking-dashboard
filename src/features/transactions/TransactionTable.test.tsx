import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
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

describe('TransactionTable', () => {
  it('renders one row per transaction under the column headers', () => {
    render(<TransactionTable transactions={transactions} />)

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
    render(<TransactionTable transactions={transactions} />)

    expect(screen.getByRole('cell', { name: '+€2,800.00' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '-€64.32' })).toBeInTheDocument()
  })

  it('shows categories with their display labels', () => {
    render(<TransactionTable transactions={transactions} />)

    const [, ...bodyRows] = screen.getAllByRole('row')
    expect(
      bodyRows.map((row) => within(row).getAllByRole('cell')[2].textContent),
    ).toEqual(['Salary', 'Groceries'])
  })

  it('shows a readable date with a machine-readable datetime', () => {
    render(<TransactionTable transactions={transactions} />)

    const date = screen.getByText('01 Dec 2026')
    expect(date.tagName).toBe('TIME')
    expect(date).toHaveAttribute('datetime', '2026-12-01T12:00:00Z')
  })

  it('flags the table as busy while new results load', () => {
    render(<TransactionTable transactions={transactions} isUpdating />)
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')
  })
})
