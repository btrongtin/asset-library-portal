import { describe, expect, it } from 'vitest'
import { countByJobFilter, matchesJobFilter, readJobFilter, writeJobFilter } from './job-filter'

describe('readJobFilter / writeJobFilter', () => {
  it('reads active and finished from the URL, anything else as all', () => {
    expect(readJobFilter(new URLSearchParams('show=active'))).toBe('active')
    expect(readJobFilter(new URLSearchParams('show=finished'))).toBe('finished')
    expect(readJobFilter(new URLSearchParams('show=done'))).toBe('all')
    expect(readJobFilter(new URLSearchParams())).toBe('all')
  })

  it('leaves the URL empty for all', () => {
    expect(writeJobFilter('all').toString()).toBe('')
    expect(writeJobFilter('finished').toString()).toBe('show=finished')
  })
})

describe('matchesJobFilter', () => {
  it('puts queued and running under active', () => {
    expect(matchesJobFilter('queued', 'active')).toBe(true)
    expect(matchesJobFilter('running', 'active')).toBe(true)
    expect(matchesJobFilter('running', 'finished')).toBe(false)
  })

  it('puts done, cancelled and failed under finished', () => {
    for (const status of ['done', 'cancelled', 'failed'] as const) {
      expect(matchesJobFilter(status, 'finished')).toBe(true)
      expect(matchesJobFilter(status, 'active')).toBe(false)
    }
  })

  it('shows a job with no known status only under all', () => {
    expect(matchesJobFilter(undefined, 'all')).toBe(true)
    expect(matchesJobFilter(undefined, 'active')).toBe(false)
    expect(matchesJobFilter(undefined, 'finished')).toBe(false)
  })
})

describe('countByJobFilter', () => {
  it('counts each filter, unknown statuses only in all', () => {
    expect(countByJobFilter(['queued', 'running', 'done', 'cancelled', undefined])).toEqual({
      all: 5,
      active: 2,
      finished: 2,
    })
  })
})
