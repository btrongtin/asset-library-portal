import { describe, expect, test } from 'vitest'
import { CAPTION_HEIGHT, columnsFor, GAP, gridLayout, rowCount, shouldLoadMore } from './grid-layout'

describe('columnsFor', () => {
  test('2 columns on a 375px phone, 5 on a PC', () => {
    expect(columnsFor(343)).toBe(2)
    expect(columnsFor(700)).toBe(3)
    expect(columnsFor(1000)).toBe(4)
    expect(columnsFor(1200)).toBe(5)
  })
})

describe('gridLayout', () => {
  test('cards fill the width with gaps between them', () => {
    const { columns, cardWidth, rowHeight } = gridLayout(1264)
    expect(columns).toBe(5)
    expect(cardWidth * columns + GAP * (columns - 1)).toBeCloseTo(1264)
    expect(rowHeight).toBe(Math.round(cardWidth + CAPTION_HEIGHT + GAP))
  })

  test('a zero width (before the first measure) gives no negative sizes', () => {
    expect(gridLayout(0).cardWidth).toBe(0)
  })
})

test('rowCount rounds a partial last row up', () => {
  expect(rowCount(0, 5)).toBe(0)
  expect(rowCount(10, 5)).toBe(2)
  expect(rowCount(11, 5)).toBe(3)
})

describe('shouldLoadMore', () => {
  const ready = { hasNextPage: true, isFetching: false }
  test('loads when the view nears the last loaded row', () => {
    expect(shouldLoadMore(16, 20, ready)).toBe(true)
    expect(shouldLoadMore(15, 20, ready)).toBe(false)
  })
  test('never while a page is on the way or after the last page', () => {
    expect(shouldLoadMore(19, 20, { ...ready, isFetching: true })).toBe(false)
    expect(shouldLoadMore(19, 20, { ...ready, hasNextPage: false })).toBe(false)
  })
})
