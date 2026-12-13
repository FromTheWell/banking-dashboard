import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './testUtils'

describe('App', () => {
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
