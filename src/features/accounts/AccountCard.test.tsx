import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { Account } from '../../api/schemas'
import { AccountCard } from './AccountCard'

const account: Account = {
  id: 'acc-test',
  bankName: 'Test Bank',
  name: 'Gold Card',
  type: 'credit',
  iban: 'ES45 0000 0000 0000 0000 9012',
  balance: { minorUnits: -43215, currency: 'EUR' },
}

function renderCard({ balanceShown = false } = {}) {
  render(
    <MemoryRouter>
      <AccountCard account={account} balanceShown={balanceShown} />
    </MemoryRouter>,
  )
}

describe('AccountCard', () => {
  it('links to the account transactions', () => {
    renderCard()
    expect(screen.getByRole('link', { name: 'Gold Card' })).toHaveAttribute(
      'href',
      '/accounts/acc-test',
    )
  })

  it('shows the bank and the account type', () => {
    renderCard()
    expect(
      screen.getByRole('heading', { name: 'Gold Card' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Test Bank')).toBeInTheDocument()
    expect(screen.getByText('Credit card')).toBeInTheDocument()
  })

  it('masks the IBAN', () => {
    renderCard()
    expect(screen.getByText('•••• 9012')).toBeInTheDocument()
    expect(screen.queryByText(/ES45/)).not.toBeInTheDocument()
  })

  it('hides the balance unless the page shows balances', () => {
    renderCard()

    expect(screen.getByText('Hidden')).toBeInTheDocument()
    // Not just blurred: the real amount isn't in the page.
    expect(document.body).not.toHaveTextContent('432.15')
  })

  it('shows the balance when the page shows balances', () => {
    renderCard({ balanceShown: true })

    expect(screen.getByText('-€432.15')).toBeInTheDocument()
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
  })
})
