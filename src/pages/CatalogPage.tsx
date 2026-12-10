import { Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { StateMessage } from '@/components/StateMessage'
import { Button } from '@/components/ui/button'
import { useAssets } from '@/features/catalog/api/use-assets'
import { AssetGrid } from '@/features/catalog/ui/AssetGrid'
import { GridSkeleton } from '@/features/catalog/ui/GridSkeleton'
import { SearchBar } from '@/features/catalog/ui/SearchBar'
import { errorMessage } from '@/shared/api/error-message'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePageTitle } from '@/shared/hooks/use-page-title'

const SEARCH_DEBOUNCE_MS = 250
const numberFormat = new Intl.NumberFormat('en')

export function CatalogPage() {
  usePageTitle('Catalog')
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const [input, setInput] = useState(q)
  const debounced = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS)

  // The search lives in the URL, so a reload or a shared link keeps it.
  useEffect(() => {
    if (debounced === q) return
    setSearchParams(debounced ? { q: debounced } : {}, { replace: true })
  }, [debounced, q, setSearchParams])

  const {
    data,
    error,
    isPending,
    isError,
    isFetchNextPageError,
    isPlaceholderData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useAssets(q)
  const assets = data?.pages.flatMap((page) => page.items) ?? []
  const total = data?.pages[0]?.total ?? 0

  const loadMore = useCallback(() => {
    void fetchNextPage()
  }, [fetchNextPage])

  const clearSearch = () => setInput('')

  return (
    <section aria-labelledby="catalog-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="catalog-title" className="text-2xl sm:text-3xl">
            Catalog
          </h1>
          <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
            {data && !isPlaceholderData
              ? q
                ? `${numberFormat.format(total)} results for “${q}”`
                : `${numberFormat.format(total)} products`
              : isError
                ? ''
                : 'Loading products…'}
          </p>
        </div>
        <SearchBar value={input} onChange={setInput} />
      </div>

      {isPending ? (
        <GridSkeleton />
      ) : isError && assets.length === 0 ? (
        <StateMessage
          role="alert"
          title="The catalog could not be loaded"
          action={<Button onClick={() => void refetch()}>Try again</Button>}
        >
          {errorMessage(error)}
        </StateMessage>
      ) : assets.length === 0 ? (
        <StateMessage title={`No products match “${q}”`} action={<Button variant="outline" onClick={clearSearch}>Clear search</Button>}>
          Try a shorter word, or part of a name such as “Stella”.
        </StateMessage>
      ) : (
        <div className={isPlaceholderData ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <AssetGrid
            assets={assets}
            hasNextPage={hasNextPage}
            // After a failed page, wait for the user's "Load more" instead of retrying in a loop.
            isFetchingNextPage={isFetchingNextPage || isFetchNextPageError}
            onLoadMore={loadMore}
          />
          <GridFooter
            loaded={assets.length}
            total={total}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={hasNextPage}
            nextPageError={isFetchNextPageError ? errorMessage(error) : null}
            onRetry={loadMore}
          />
        </div>
      )}
    </section>
  )
}

interface GridFooterProps {
  loaded: number
  total: number
  isFetchingNextPage: boolean
  hasNextPage: boolean
  nextPageError: string | null
  onRetry: () => void
}

function GridFooter({ loaded, total, isFetchingNextPage, hasNextPage, nextPageError, onRetry }: GridFooterProps) {
  return (
    <div className="flex min-h-16 flex-col items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
      {nextPageError ? (
        <div role="alert" className="flex flex-col items-center gap-2">
          <p>{nextPageError}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Load more
          </Button>
        </div>
      ) : isFetchingNextPage ? (
        <p className="flex items-center gap-2">
          <Loader2 aria-hidden className="size-4 animate-spin" /> Loading more…
        </p>
      ) : !hasNextPage ? (
        <p>All {numberFormat.format(total)} products shown</p>
      ) : null}
      <p className="font-mono text-xs tabular-nums">
        {numberFormat.format(loaded)} of {numberFormat.format(total)} loaded
      </p>
    </div>
  )
}
