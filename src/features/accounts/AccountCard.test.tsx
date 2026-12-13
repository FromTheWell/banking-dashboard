import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <AccountCard account={account} />
    </MemoryRouter>,
  )
  return { user }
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

  it('hides the balance until the user asks to see it', () => {
    renderCard()

    expect(screen.getByText('Hidden')).toBeInTheDocument()
    // Not just blurred: the real amount isn't in the page.
    expect(document.body).not.toHaveTextContent('432.15')
  })

  it('shows and hides the balance with the eye button', async () => {
    const { user } = renderCard()

    await user.click(
      screen.getByRole('button', { name: 'Show Gold Card balance' }),
    )
    expect(screen.getByText('-€432.15')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Hide Gold Card balance' }),
    )
    expect(screen.queryByText('-€432.15')).not.toBeInTheDocument()
  })

  it('reveals the balance with the keyboard, without opening the account', async () => {
    const { user } = renderCard()

    await user.tab() // the account link
    await user.tab() // the eye button
    expect(
      screen.getByRole('button', { name: 'Show Gold Card balance' }),
    ).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(screen.getByText('-€432.15')).toBeInTheDocument()
  })
})
