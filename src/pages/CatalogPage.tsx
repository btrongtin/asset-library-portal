import { Loader2 } from 'lucide-react'
import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { useSearchParams } from 'react-router'
import { StateMessage } from '@/components/StateMessage'
import { Button } from '@/components/ui/button'
import { useAssets } from '@/features/catalog/api/use-assets'
import {
  ASSET_STATUSES,
  type CatalogFilters,
  describeResults,
  hasFilters,
  PROJECTS,
  readFilters,
  STATUS_LABEL,
  writeFilters,
} from '@/features/catalog/core/catalog-filters'
import { AssetGrid } from '@/features/catalog/ui/AssetGrid'
import { FilterSelect } from '@/features/catalog/ui/FilterSelect'
import { GridSkeleton } from '@/features/catalog/ui/GridSkeleton'
import { SearchBar } from '@/features/catalog/ui/SearchBar'
import { errorMessage } from '@/shared/api/error-message'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePageTitle } from '@/shared/hooks/use-page-title'

const SEARCH_DEBOUNCE_MS = 250
const numberFormat = new Intl.NumberFormat('en')
const PROJECT_OPTIONS = PROJECTS.map((project) => ({ value: project, label: project }))
const STATUS_OPTIONS = ASSET_STATUSES.map((status) => ({ value: status, label: STATUS_LABEL[status] }))

export function CatalogPage() {
  usePageTitle('Catalog')
  // The filters live in the URL, so a reload or a shared link keeps them.
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readFilters(searchParams)
  const [input, setInput] = useState(filters.q)
  const debounced = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS)

  const updateFilters = useCallback(
    (patch: Partial<CatalogFilters>) =>
      setSearchParams((current) => writeFilters({ ...readFilters(current), ...patch }), { replace: true }),
    [setSearchParams],
  )

  // Project and status apply at once; the search waits until typing pauses. Only a settled search
  // writes the URL, so a URL changed from outside (the header's Catalog link) is not overwritten.
  const onSearchSettled = useEffectEvent((q: string) => {
    if (q !== filters.q) updateFilters({ q })
  })
  useEffect(() => onSearchSettled(debounced), [debounced])

  // The URL's search changed from outside: show it in the search box.
  const [urlQ, setUrlQ] = useState(filters.q)
  if (filters.q !== urlQ) {
    setUrlQ(filters.q)
    if (filters.q !== debounced) setInput(filters.q)
  }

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
  } = useAssets(filters)
  const assets = data?.pages.flatMap((page) => page.items) ?? []
  const total = data?.pages[0]?.total ?? 0

  const loadMore = useCallback(() => {
    void fetchNextPage()
  }, [fetchNextPage])

  // The search box clears now; the URL's `q` follows after the debounce.
  const clearFilters = () => {
    setInput('')
    updateFilters({ project: '', status: '' })
  }
  const filtered = hasFilters({ ...filters, q: input.trim() })
  const onlySearch = filters.q && !filters.project && !filters.status

  return (
    <section aria-labelledby="catalog-title" className="flex flex-col gap-6">
      {/* Title and filters share one row on wide screens, so a 1280×720 screen still shows two full rows. */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 id="catalog-title" className="text-2xl sm:text-3xl">
            Catalog
          </h1>
          <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
            {data && !isPlaceholderData ? describeResults(total, filters) : isError ? '' : 'Loading products…'}
          </p>
        </div>
        <div role="search" aria-label="Catalog filters" className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="md:min-w-0 md:flex-1 lg:w-72 lg:flex-none">
            <SearchBar value={input} onChange={setInput} />
          </div>
          <div className="grid grid-cols-2 gap-2 md:flex">
            <div className="md:w-44 xl:w-48">
              <FilterSelect
                label="Project"
                allLabel="All projects"
                value={filters.project}
                options={PROJECT_OPTIONS}
                onChange={(project) => updateFilters({ project })}
              />
            </div>
            <div className="md:w-36 xl:w-40">
              <FilterSelect
                label="Status"
                allLabel="All statuses"
                value={filters.status}
                options={STATUS_OPTIONS}
                onChange={(status) => updateFilters({ status })}
              />
            </div>
          </div>
          {filtered && (
            <Button variant="ghost" className="self-start md:self-auto" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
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
        <StateMessage
          title={onlySearch ? `No products match “${filters.q}”` : 'No products match these filters'}
          action={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        >
          {onlySearch
            ? 'Try a shorter word, or part of a name such as “Stella”.'
            : 'Try another project or status, or clear the filters to see every product.'}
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
