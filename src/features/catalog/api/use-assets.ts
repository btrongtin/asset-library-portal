import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { phiroApi } from '@/shared/api/phiro-api'

/**
 * The catalog as cursor pages. A new search is a new query key, so it starts again without a
 * cursor; the previous results stay on screen until the new first page arrives.
 */
export function useAssets(q: string) {
  return useInfiniteQuery({
    queryKey: ['assets', q],
    queryFn: ({ pageParam, signal }) => phiroApi.listAssets({ q, cursor: pageParam }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    placeholderData: keepPreviousData,
  })
}
