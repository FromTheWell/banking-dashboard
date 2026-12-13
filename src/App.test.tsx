import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './testUtils'

describe('App', () => {
  it('shows the product name in the header on every page, linking home', async () => {
    const { user } = renderApp('/payments/new')

    const home = within(screen.getByRole('banner')).getByRole('link', {
      name: 'Open Banking Dashboard',
    })
    await user.click(home)

    expect(
      await screen.findByRole('heading', { level: 1, name: /your accounts/i }),
    ).toBeInTheDocument()
  })

  it('shows a not found page for an unknown URL, with a way back', async () => {
    const { user } = renderApp('/no-such-page')

    expect(
      screen.getByRole('heading', { name: /page not found/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /back to accounts/i }))
    expect(
      screen.queryByRole('heading', { name: /page not found/i }),
    ).not.toBeInTheDocument()
  })
})
