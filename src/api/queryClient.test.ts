import { describe, expect, it } from 'vitest';
import { ApiError } from './client';
import { createQueryClient, shouldRetry } from './queryClient';

describe('shouldRetry', () => {
  it('does not retry client errors', () => {
    expect(shouldRetry(0, new ApiError(404))).toBe(false);
    expect(shouldRetry(0, new ApiError(400))).toBe(false);
  });

  it('retries server errors up to 3 times', () => {
    expect(shouldRetry(0, new ApiError(500))).toBe(true);
    expect(shouldRetry(2, new ApiError(503))).toBe(true);
    expect(shouldRetry(3, new ApiError(500))).toBe(false);
  });

  it('retries network and other unexpected errors up to 3 times', () => {
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true);
    expect(shouldRetry(3, new TypeError('Failed to fetch'))).toBe(false);
  });
});


describe('createQueryClient', () => {
  it('skips retries on client errors and caches queries for 30 seconds', () => {
    const { queries } = createQueryClient().getDefaultOptions();
    expect(queries?.retry).toBe(shouldRetry);
    expect(queries?.staleTime).toBe(30_000);
  });
});
