import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ApiError, apiGet } from './client'

const schema = z.object({ id: z.string() })

function mockFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('apiGet', () => {
  it('requests the path under /api and passes the abort signal', async () => {
    const fetchMock = mockFetch(json({ id: 'a1' }))
    const controller = new AbortController()

    await apiGet('/accounts', schema, controller.signal)

    expect(fetchMock).toHaveBeenCalledWith('/api/accounts', {
      signal: controller.signal,
    })
  })

  it('returns the parsed body on success', async () => {
    mockFetch(json({ id: 'a1' }))
    await expect(apiGet('/accounts/a1', schema)).resolves.toEqual({ id: 'a1' })
  })

  it('throws when the body does not match the schema', async () => {
    mockFetch(json({ id: 42 }))
    await expect(apiGet('/accounts/a1', schema)).rejects.toBeInstanceOf(
      z.ZodError,
    )
  })

  it('throws an ApiError with the status and error code on failure', async () => {
    mockFetch(json({ code: 'not_found' }, 404))

    const error = await apiGet('/accounts/missing', schema).catch(
      (e: unknown) => e,
    )

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, code: 'not_found' })
  })

  it('throws an ApiError without a code when the error body is not JSON', async () => {
    mockFetch(new Response('Internal Server Error', { status: 500 }))

    const error = await apiGet('/accounts', schema).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 500, code: undefined })
  })
})
