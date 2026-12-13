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

function renderCard() {
  render(
    <MemoryRouter>
      <AccountCard account={account} />
    </MemoryRouter>,
  )
}

describe('AccountCard', () => {
  it('links to the account transactions', () => {
    renderCard()
    expect(screen.getByRole('link', { name: /gold card/i })).toHaveAttribute(
      'href',
      '/accounts/acc-test',
    )
  })

  it('shows the bank, account type and balance', () => {
    renderCard()
    expect(
      screen.getByRole('heading', { name: 'Gold Card' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Test Bank')).toBeInTheDocument()
    expect(screen.getByText(/credit card/i)).toBeInTheDocument()
    expect(screen.getByText('-€432.15')).toBeInTheDocument()
  })

  it('masks the IBAN', () => {
    renderCard()
    expect(screen.getByText(/•••• 9012/)).toBeInTheDocument()
    expect(screen.queryByText(/ES45/)).not.toBeInTheDocument()
  })
})
