import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Asset } from '@/domain/asset'
import { useElementWidth } from '@/shared/hooks/use-element-width'
import { GAP, gridLayout, rowCount, shouldLoadMore } from '../core/grid-layout'
import { AssetCard } from './AssetCard'

interface AssetGridProps {
  assets: Asset[]
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}

/**
 * A window-scrolled grid that only mounts the rows near the viewport, so 10,000 items cost the
 * same as 50. Scroll position lives in the virtualizer, not in React state.
 */
export function AssetGrid({ assets, hasNextPage, isFetchingNextPage, onLoadMore }: AssetGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const width = useElementWidth(containerRef)
  const { columns, rowHeight } = gridLayout(width)
  const rows = rowCount(assets.length, columns)

  const [scrollMargin, setScrollMargin] = useState(0)
  useLayoutEffect(() => {
    const element = containerRef.current
    if (element) setScrollMargin(element.getBoundingClientRect().top + window.scrollY)
  }, [width])

  const virtualizer = useWindowVirtualizer({
    count: rows,
    estimateSize: () => rowHeight,
    overscan: 3,
    scrollMargin,
  })

  // The row height follows the width: re-measure when it changes.
  useEffect(() => {
    virtualizer.measure()
  }, [virtualizer, rowHeight])

  const virtualRows = virtualizer.getVirtualItems()
  const lastVisibleRow = virtualRows.at(-1)?.index ?? -1

  useEffect(() => {
    if (shouldLoadMore(lastVisibleRow, rows, { hasNextPage, isFetching: isFetchingNextPage })) onLoadMore()
  }, [lastVisibleRow, rows, hasNextPage, isFetchingNextPage, onLoadMore])

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
      {width > 0 &&
        virtualRows.map((row) => (
          <ul
            key={row.key}
            className="absolute top-0 left-0 grid w-full"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              columnGap: GAP,
              height: rowHeight - GAP,
              transform: `translateY(${row.start - scrollMargin}px)`,
            }}
          >
            {assets.slice(row.index * columns, row.index * columns + columns).map((asset) => (
              <li key={asset.id}>
                <AssetCard asset={asset} />
              </li>
            ))}
          </ul>
        ))}
    </div>
  )
}
