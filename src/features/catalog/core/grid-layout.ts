/** Space under each image for the name, project and status. Matches AssetCard's caption. */
export const CAPTION_HEIGHT = 64
export const GAP = 16

/** Cards never get narrower than this, except on the smallest phones (where 2 columns win). */
export const MIN_CARD_WIDTH = 180
export const MIN_COLUMNS = 2
export const MAX_COLUMNS = 6

/**
 * As many columns as fit cards of at least MIN_CARD_WIDTH: 2 on a 375px phone, 3–4 on a tablet,
 * 6 on a PC, so a 1280×720 screen shows two full rows (12 products; the brief asks for 10).
 */
export function columnsFor(width: number): number {
  const fit = Math.floor((width + GAP) / (MIN_CARD_WIDTH + GAP))
  return Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, fit))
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
