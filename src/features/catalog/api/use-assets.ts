import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { phiroApi } from '@/shared/api/phiro-api'
import type { CatalogFilters } from '../core/catalog-filters'

/**
 * The catalog as cursor pages. New filters are a new query key, so the list starts again without
 * a cursor; the previous results stay on screen until the new first page arrives.
 */
export function useAssets({ q, project, status }: CatalogFilters) {
  return useInfiniteQuery({
    queryKey: ['assets', q, project, status],
    queryFn: ({ pageParam, signal }) => phiroApi.listAssets({ q, project, status, cursor: pageParam }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    placeholderData: keepPreviousData,
  })
}
