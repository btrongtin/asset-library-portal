import { ApiError, NetworkError } from './http'

/** A sentence a non-technical user can act on, for any error a request can end with. */
export function errorMessage(error: unknown): string {
  if (error instanceof NetworkError) return 'The server could not be reached. Check that the API is running, then try again.'
  if (error instanceof ApiError) {
    if (error.status === 429) return 'Too many requests in a short time. Wait a few seconds, then try again.'
    if (error.status >= 500) return 'The server had a problem. Try again in a moment.'
    return error.message
  }
  return 'Something went wrong. Try again.'
}
