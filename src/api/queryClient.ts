import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './client'

// Exported for the demo's 'flaky' scenario, which must outlast these retries.
export const MAX_RETRIES = 3

// Reuse cached data for 30s when moving between pages. Mutations invalidate
// what they change (see useCreatePayment), so the user's own updates show at once.
const STALE_TIME_MS = 30_000

/**
 * Retry network failures and server errors (5xx), but not client errors (4xx):
 * a 404 or 400 will not change on retry, and retrying only delays the error page.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500)
    return false
  return failureCount < MAX_RETRIES
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry, staleTime: STALE_TIME_MS },
    },
  })
}
