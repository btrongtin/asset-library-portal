import { expect, test } from 'vitest'
import { errorMessage } from './error-message'
import { ApiError, NetworkError } from './http'

test('says what to do for each kind of failure', () => {
  expect(errorMessage(new NetworkError(new TypeError('Failed to fetch')))).toMatch(/could not be reached/)
  expect(errorMessage(new ApiError(429, null, 5))).toMatch(/Too many requests/)
  expect(errorMessage(new ApiError(502, null))).toMatch(/API is not responding/)
  expect(errorMessage(new ApiError(503, null))).toMatch(/server had a problem/)
  expect(errorMessage(new ApiError(409, { code: 'conflict', message: 'Already done.' }))).toBe('Already done.')
})
