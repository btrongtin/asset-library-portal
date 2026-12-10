import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/http'

const MAX_RETRIES = 2
const MAX_RATE_LIMIT_RETRIES = 3

function isRateLimited(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 429
}

/**
 * Retries network errors and 5xx a couple of times; a 4xx (or an unreadable 2xx) will not change on retry.
 * A 429 (the backend allows 120 requests a minute) is retried after the server's `Retry-After`.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          if (isRateLimited(error)) return failureCount < MAX_RATE_LIMIT_RETRIES
          return !(error instanceof ApiError && error.status < 500) && failureCount < MAX_RETRIES
        },
        retryDelay: (attempt, error) =>
          isRateLimited(error) && error.retryAfter
            ? error.retryAfter * 1000
            : Math.min(1000 * 2 ** attempt, 8000),
        refetchOnWindowFocus: false,
      },
    },
  })
}
