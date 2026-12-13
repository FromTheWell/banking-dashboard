import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { StrictMode } from 'react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

/**
 * Renders the whole app at a given URL with fresh providers, as main.tsx does,
 * StrictMode included: its double-run effects surface cleanup bugs in tests.
 * A new QueryClient per test keeps the cache from leaking between tests;
 * retries are off so error states appear immediately.
 */
export function renderApp(route = '/') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  const user = userEvent.setup()
  const utils = render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>
    </StrictMode>,
  )

  return { user, ...utils }
}
