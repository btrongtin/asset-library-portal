import { describe, expect, test } from 'vitest'
import { createMemoryStorage } from '@/shared/lib/storage'
import type { Job } from '@/domain/job'
import {
  addRecord,
  createJobHistory,
  HISTORY_KEY,
  latestForProduct,
  MAX_RECORDS,
  parseHistory,
  saveFinal,
  type JobRecord,
} from './job-history'

const record = (id: string): JobRecord => ({ id, label: `Job ${id}`, productId: 'ast_00001', startedAt: '2026-12-10T08:00:00Z' })

describe('addRecord', () => {
  test('puts the newest first and never lists an id twice', () => {
    const records = addRecord(addRecord([record('a')], record('b')), record('a'))
    expect(records.map((r) => r.id)).toEqual(['a', 'b'])
  })

  test('keeps at most MAX_RECORDS', () => {
    let records: JobRecord[] = []
    for (let i = 0; i < MAX_RECORDS + 5; i++) records = addRecord(records, record(String(i)))
    expect(records).toHaveLength(MAX_RECORDS)
    expect(records[0].id).toBe(String(MAX_RECORDS + 4))
  })
})

test('parseHistory skips malformed entries instead of failing', () => {
  expect(parseHistory('nope')).toEqual([])
  expect(parseHistory([record('a'), { id: 1 }, null])).toEqual([record('a')])
})

test('the history survives a reload through storage', () => {
  const storage = createMemoryStorage()
  createJobHistory(storage).add(record('a'))
  expect(createJobHistory(storage).get()).toEqual([record('a')])
  storage.setItem(HISTORY_KEY, '{broken')
  expect(createJobHistory(storage).get()).toEqual([])
})

const job = (status: Job['status'], progress: number): Job => ({
  job_id: 'a',
  status,
  progress,
  created_at: '2026-12-10T08:00:00Z',
  error: null,
})

describe('saveFinal', () => {
  test('keeps the finished snapshot on its record, because the backend forgets finished jobs', () => {
    const records = saveFinal([record('a'), record('b')], job('done', 100))
    expect(records[0].final).toEqual(job('done', 100))
    expect(records[1].final).toBeUndefined()
  })

  test('ignores a job that is still running, and returns the same list when nothing changes', () => {
    const records = [record('a')]
    expect(saveFinal(records, job('running', 40))).toBe(records)
    const saved = saveFinal(records, job('cancelled', 35))
    expect(saveFinal(saved, job('cancelled', 35))).toBe(saved)
  })

  test('ignores a job that is not in the list', () => {
    const records = [record('b')]
    expect(saveFinal(records, job('done', 100))).toBe(records)
  })

  test('the final snapshot survives a reload; a malformed one is dropped, the record kept', () => {
    const storage = createMemoryStorage()
    const history = createJobHistory(storage)
    history.add(record('a'))
    history.saveFinal(job('done', 100))
    expect(createJobHistory(storage).get()[0].final).toEqual(job('done', 100))

    expect(parseHistory([{ ...record('a'), final: { status: 'exploded' } }])).toEqual([record('a')])
  })
})

describe('latestForProduct', () => {
  test('returns the newest request for the product, or null', () => {
    const other = { ...record('c'), productId: 'ast_00002' }
    const records = [other, record('b'), record('a')]
    expect(latestForProduct(records, 'ast_00001')?.id).toBe('b')
    expect(latestForProduct(records, 'ast_00002')?.id).toBe('c')
    expect(latestForProduct(records, 'ast_09999')).toBeNull()
  })
})
