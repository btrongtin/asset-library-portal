// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch, NetworkError } from './http'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function json(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' }, ...init })
}

/** Rejects with what apiFetch threw, so a test can look at it. */
async function failure(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise
  } catch (error) {
    return error
  }
  throw new Error('expected apiFetch to reject')
}

describe('apiFetch', () => {
  it('resolves the parsed body and passes the request options through', async () => {
    fetchMock.mockResolvedValue(json({ id: 'job_1' }))
    const init = { method: 'POST' }

    await expect(apiFetch('/api/jobs', init)).resolves.toEqual({ id: 'job_1' })
    const [url, passed] = fetchMock.mock.calls[0]!
    expect(String(url)).toBe(new URL('/api/jobs', window.location.href).href)
    expect(passed).toBe(init)
  })

  it('resolves undefined on 204', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    await expect(apiFetch('/api/x')).resolves.toBeUndefined()
  })

  it('throws ApiError with the server message and code on an error status', async () => {
    fetchMock.mockResolvedValue(json({ error: { code: 'not_found', message: 'Job not found.' } }, { status: 404 }))

    const error = await failure(apiFetch('/api/jobs/x'))
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Job not found.', body: { code: 'not_found' }, retryAfter: null })
  })

  it('still throws ApiError, with a generic message, when the error body is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 }))

    const error = await failure(apiFetch('/api/assets'))
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 502, body: null, message: 'Request failed with status 502' })
  })

  it('reads Retry-After seconds from a 429', async () => {
    fetchMock.mockResolvedValue(
      json({ error: { code: 'rate_limited', message: 'Too many requests.' } }, { status: 429, headers: { 'Retry-After': '7' } }),
    )
    expect(await failure(apiFetch('/api/assets'))).toMatchObject({ status: 429, retryAfter: 7 })
  })

  it.each(['soon', '0', '-3'])('ignores a Retry-After of %j', async (value) => {
    fetchMock.mockResolvedValue(new Response(null, { status: 429, headers: { 'Retry-After': value } }))
    expect(await failure(apiFetch('/api/assets'))).toMatchObject({ retryAfter: null })
  })

  it('throws NetworkError, keeping the cause, when the server cannot be reached', async () => {
    const cause = new TypeError('Failed to fetch')
    fetchMock.mockRejectedValue(cause)

    const error = await failure(apiFetch('/api/assets'))
    expect(error).toBeInstanceOf(NetworkError)
    expect((error as NetworkError).cause).toBe(cause)
  })

  it('throws NetworkError when the connection drops while the body is read', async () => {
    const body = new ReadableStream({ start: (controller) => controller.error(new TypeError('terminated')) })
    fetchMock.mockResolvedValue(new Response(body, { status: 200 }))

    expect(await failure(apiFetch('/api/assets'))).toBeInstanceOf(NetworkError)
  })

  it('throws ApiError "invalid_response" when a 2xx body is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<!doctype html>', { status: 200 }))

    const error = await failure(apiFetch('/api/assets'))
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 200, body: { code: 'invalid_response' } })
  })

  it('rethrows an abort unchanged, so callers can ignore it', async () => {
    const abort = new DOMException('The operation was aborted.', 'AbortError')
    fetchMock.mockRejectedValue(abort)

    expect(await failure(apiFetch('/api/assets'))).toBe(abort)
  })
})
