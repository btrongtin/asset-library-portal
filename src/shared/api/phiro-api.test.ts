// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PAGE_SIZE, phiroApi } from './phiro-api'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockImplementation(() => Promise.resolve(new Response('{}')))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Path and query of the one request made, as the server would see it. */
function requested(): { path: string; params: URLSearchParams; init: RequestInit | undefined } {
  expect(fetchMock).toHaveBeenCalledTimes(1)
  const [input, init] = fetchMock.mock.calls[0]!
  const url = new URL(String(input))
  return { path: url.pathname, params: url.searchParams, init }
}

describe('phiroApi.listAssets', () => {
  it('asks for one page and sends no empty filter', async () => {
    await phiroApi.listAssets({ q: '', project: '', status: '', cursor: null })

    const { path, params } = requested()
    expect(path).toBe('/api/assets')
    expect([...params]).toEqual([['limit', String(PAGE_SIZE)]])
  })

  it('sends search, filters and the cursor exactly as given', async () => {
    const signal = new AbortController().signal
    await phiroApi.listAssets({ q: 'poster & print', project: 'Nordic Loft', status: 'review', cursor: 'NTAu/My+=' }, signal)

    const { params, init } = requested()
    expect(params.get('q')).toBe('poster & print')
    expect(params.get('project')).toBe('Nordic Loft')
    expect(params.get('status')).toBe('review')
    // The cursor is opaque: it must reach the API unchanged, even with + / =.
    expect(params.get('cursor')).toBe('NTAu/My+=')
    expect(init?.signal).toBe(signal)
  })
})

describe('phiroApi paths', () => {
  it('encodes ids into the path, so an odd id cannot reach another endpoint', async () => {
    await phiroApi.productFrames('../jobs?x')
    expect(String(fetchMock.mock.calls[0]![0])).toContain('/api/products/..%2Fjobs%3Fx/frames')
  })

  it('cancels with a POST to the job', async () => {
    await phiroApi.cancelJob('job_1')
    const { path, init } = requested()
    expect(path).toBe('/api/jobs/job_1/cancel')
    expect(init?.method).toBe('POST')
  })

  it('builds the SSE URL for a job', () => {
    expect(phiroApi.jobEventsUrl('job 1')).toBe('/api/jobs/job%201/events')
  })
})

describe('phiroApi.createJob', () => {
  it('posts the label as JSON', async () => {
    await phiroApi.createJob('Render ast_00042')

    const { path, init } = requested()
    expect(path).toBe('/api/jobs')
    expect(init?.method).toBe('POST')
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
    expect(JSON.parse(String(init?.body))).toEqual({ label: 'Render ast_00042' })
  })
})
