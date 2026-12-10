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
  it('counts loaded products out of the total', () => {
    expect(describeResults(60, 10000, { q: '', project: '', status: '' })).toBe('Showing 60 of 10,000 products')
  })

  it('keeps the same wording when only project or status is set', () => {
    expect(describeResults(60, 4557, { q: '', project: 'Nordic Loft', status: 'approved' })).toBe(
      'Showing 60 of 4,557 products',
    )
  })

  it('says "results" and quotes the search', () => {
    expect(describeResults(12, 12, { q: 'poster', project: '', status: 'review' })).toBe(
      'Showing 12 of 12 results for “poster”',
    )
  })

  it('uses the singular for one match', () => {
    expect(describeResults(1, 1, { q: 'poster 42', project: '', status: '' })).toBe('Showing 1 of 1 result for “poster 42”')
    expect(describeResults(1, 1, { q: '', project: 'Nordic Loft', status: '' })).toBe('Showing 1 of 1 product')
  })
})
