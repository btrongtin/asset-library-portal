import { describe, expect, it } from 'vitest'
import { describeResults, hasFilters, readFilters, writeFilters } from './catalog-filters'

describe('readFilters', () => {
  it('reads search, project and status from the URL', () => {
    const params = new URLSearchParams('q=poster&project=Nordic+Loft&status=approved')
    expect(readFilters(params)).toEqual({ q: 'poster', project: 'Nordic Loft', status: 'approved' })
  })

  it('treats missing values as no filter', () => {
    expect(readFilters(new URLSearchParams())).toEqual({ q: '', project: '', status: '' })
  })

  it('ignores a status or project the API does not have', () => {
    const params = new URLSearchParams('project=Nowhere&status=deleted')
    expect(readFilters(params)).toEqual({ q: '', project: '', status: '' })
  })
})

describe('writeFilters', () => {
  it('writes only the filters that are set, so a clean catalog has a clean URL', () => {
    expect(writeFilters({ q: '', project: '', status: '' }).toString()).toBe('')
    expect(writeFilters({ q: 'poster', project: '', status: 'review' }).toString()).toBe('q=poster&status=review')
  })

  it('round-trips through the URL', () => {
    const filters = { q: 'poster 42', project: 'Fjord House', status: 'draft' } as const
    expect(readFilters(writeFilters(filters))).toEqual(filters)
  })
})

describe('hasFilters', () => {
  it('is true when any filter is set', () => {
    expect(hasFilters({ q: '', project: '', status: '' })).toBe(false)
    expect(hasFilters({ q: '', project: 'Fjord House', status: '' })).toBe(true)
  })
})

describe('describeResults', () => {
  it('says "products" when nothing is filtered', () => {
    expect(describeResults(10000, { q: '', project: '', status: '' })).toBe('10,000 products')
  })

  it('names every active filter', () => {
    expect(describeResults(1, { q: 'poster', project: 'Nordic Loft', status: 'review' })).toBe(
      '1 result for “poster” · Nordic Loft · In review',
    )
    expect(describeResults(42, { q: '', project: '', status: 'approved' })).toBe('42 results · Approved')
  })
})
