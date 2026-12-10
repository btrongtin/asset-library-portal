import { Loader2 } from 'lucide-react'
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { StateMessage } from '@/components/StateMessage'
import { Button } from '@/components/ui/button'
import { useAssets } from '@/features/catalog/api/use-assets'
import {
  type CatalogFilters,
  describeResults,
  hasFilters,
  PROJECTS,
  readFilters,
  writeFilters,
} from '@/features/catalog/core/catalog-filters'
import { AssetGrid } from '@/features/catalog/ui/AssetGrid'
import { FilterSelect } from '@/features/catalog/ui/FilterSelect'
import { GridSkeleton } from '@/features/catalog/ui/GridSkeleton'
import { SearchBar } from '@/features/catalog/ui/SearchBar'
import { StatusPills } from '@/features/catalog/ui/StatusPills'
import heroImage from '@/features/catalog/ui/catalog-hero.jpg'
import { revealResultsStart } from '@/features/catalog/ui/scroll-results'
import { errorMessage } from '@/shared/api/error-message'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePageTitle } from '@/shared/hooks/use-page-title'

const SEARCH_DEBOUNCE_MS = 250
const numberFormat = new Intl.NumberFormat('en')
const PROJECT_OPTIONS = PROJECTS.map((project) => ({ value: project, label: project }))

export function CatalogPage() {
  usePageTitle('Catalog')
  // The filters live in the URL, so a reload or a shared link keeps them.
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readFilters(searchParams)
  const [input, setInput] = useState(filters.q)
  const debounced = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS)

  const toolbarRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  // A new search or filter keeps the page where it is (no jump back to the hero) and brings the
  // first row of the new results up under the sticky toolbar.
  const updateFilters = useCallback(
    (patch: Partial<CatalogFilters>) => {
      if (resultsRef.current && toolbarRef.current) revealResultsStart(resultsRef.current, toolbarRef.current)
      setSearchParams((current) => writeFilters({ ...readFilters(current), ...patch }), {
        replace: true,
        preventScrollReset: true,
      })
    },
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
      {/* A low hero: the headline sits above the toolbar, so the first row of products is still on the first screen. */}
      <div className="relative -mx-(--gutter) -mt-6 overflow-hidden">
        <div className="relative h-36 sm:h-44 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[52%]">
          <img
            src={heroImage}
            alt=""
            width={860}
            height={484}
            fetchPriority="high"
            className="size-full object-cover object-[60%_center]"
          />
          <div aria-hidden className="absolute inset-y-0 -left-1 right-0 hidden bg-linear-to-r from-paper from-2% via-paper/50 to-paper-clear to-70% md:block" />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-paper to-paper-clear to-40% md:to-25%" />
        </div>
        <div className="relative px-(--gutter) pt-2 md:max-w-[58%] md:pt-10 md:pb-6 lg:max-w-184">
          <h1 id="catalog-title" className="text-display leading-[1.08]">
            Every piece we make, in one place.
          </h1>
          <p className="mt-3 text-base text-ink-2 sm:text-lg">
            Search the catalog, turn any product 360° and queue a render.
          </p>
        </div>
      </div>

      {/* The toolbar sticks under the header, so search and filters stay at hand deep in the list. */}
      <div ref={toolbarRef} className="sticky top-14 z-(--z-raised) -mx-(--gutter) -my-3 bg-paper px-(--gutter) py-3">
        <div role="search" aria-label="Catalog search and filters" className="flex flex-col gap-2 xl:flex-row xl:items-center xl:gap-3">
          <div className="xl:w-80 xl:flex-none">
            <SearchBar value={input} onChange={setInput} />
          </div>
          {/* On narrow screens the filters scroll sideways instead of wrapping, so the bar stays short. */}
          <div className="-mx-(--gutter) flex min-w-0 items-center gap-2 overflow-x-auto px-(--gutter) py-1 [scrollbar-width:none] xl:mx-0 xl:px-1">
            <StatusPills value={filters.status} onChange={(status) => updateFilters({ status })} />
            <span aria-hidden className="mx-1 h-6 w-px flex-none bg-rule-2" />
            <div className="w-44 flex-none">
              <FilterSelect
                label="Project"
                allLabel="All projects"
                value={filters.project}
                options={PROJECT_OPTIONS}
                onChange={(project) => updateFilters({ project })}
              />
            </div>
            {filtered && (
              <Button variant="ghost" size="sm" className="flex-none" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        </div>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {data && !isPlaceholderData
            ? describeResults(assets.length, total, filters)
            : isError
              ? ''
              : 'Loading products…'}
        </p>
      </div>

      <div ref={resultsRef}>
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
              total={total}
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage}
              nextPageError={isFetchNextPageError ? errorMessage(error) : null}
              onRetry={loadMore}
            />
          </div>
        )}
      </div>
    </section>
  )
}

interface GridFooterProps {
  total: number
  isFetchingNextPage: boolean
  hasNextPage: boolean
  nextPageError: string | null
  onRetry: () => void
}

function GridFooter({ total, isFetchingNextPage, hasNextPage, nextPageError, onRetry }: GridFooterProps) {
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
    </div>
  )
}
