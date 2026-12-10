import { describe, expect, test } from 'vitest'
import type { Job } from '@/domain/job'
import { newerSnapshot, parseJobEvent, STATUS_VIEW } from './job-view'

const job = (status: Job['status'], progress: number): Job => ({
  job_id: 'job_1',
  status,
  progress,
  created_at: '2026-12-10T08:00:00Z',
  error: null,
})

test('the brief’s four states plus failed all have a label', () => {
  expect(STATUS_VIEW.queued.label).toBe('Queued')
  expect(STATUS_VIEW.running.label).toBe('In progress')
  expect(STATUS_VIEW.done.label).toBe('Completed')
  expect(STATUS_VIEW.cancelled.label).toBe('Cancelled')
  expect(STATUS_VIEW.failed.tone).toBe('error')
})

describe('parseJobEvent', () => {
  test('reads a status event', () => {
    expect(parseJobEvent(JSON.stringify(job('running', 42)))).toEqual(job('running', 42))
  })
  test('ignores malformed data instead of throwing', () => {
    expect(parseJobEvent('not json')).toBeNull()
    expect(parseJobEvent('{"job_id":"x","status":"weird","progress":1}')).toBeNull()
  })
})

describe('newerSnapshot', () => {
  test('a late event never moves progress back', () => {
    expect(newerSnapshot(job('running', 50), job('running', 40))).toEqual(job('running', 50))
    expect(newerSnapshot(job('running', 50), job('running', 51))).toEqual(job('running', 51))
  })
  test('a finished status is final', () => {
    expect(newerSnapshot(job('cancelled', 30), job('running', 31)).status).toBe('cancelled')
    expect(newerSnapshot(job('running', 30), job('cancelled', 30)).status).toBe('cancelled')
  })
})
