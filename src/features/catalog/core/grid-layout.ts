/** Space under each image for the name, project and status. Matches AssetCard's caption. */
export const CAPTION_HEIGHT = 64
export const GAP = 16

/** Columns for a container width: 2 on phones, up to 5 on wide screens (two full rows = 10 items on a PC). */
export function columnsFor(width: number): number {
  if (width >= 1200) return 5
  if (width >= 900) return 4
  if (width >= 560) return 3
  return 2
}

export interface GridLayout {
  columns: number
  cardWidth: number
  /** Height of one row, gap included: what the virtualizer steps by. */
  rowHeight: number
}

/** Square images, so a row's height follows from the card width. */
export function gridLayout(width: number): GridLayout {
  const columns = columnsFor(width)
  const cardWidth = Math.max(0, (width - GAP * (columns - 1)) / columns)
  return { columns, cardWidth, rowHeight: Math.round(cardWidth + CAPTION_HEIGHT + GAP) }
}

/** Number of grid rows for `count` items. */
export function rowCount(count: number, columns: number): number {
  return Math.ceil(count / columns)
}

/**
 * Whether to fetch the next page: the last rendered row is within `threshold` rows of the end
 * of what is loaded, more pages exist, and no page is already on the way.
 */
export function shouldLoadMore(
  lastVisibleRow: number,
  loadedRows: number,
  { hasNextPage, isFetching, threshold = 3 }: { hasNextPage: boolean; isFetching: boolean; threshold?: number },
): boolean {
  return hasNextPage && !isFetching && lastVisibleRow >= loadedRows - 1 - threshold
}
