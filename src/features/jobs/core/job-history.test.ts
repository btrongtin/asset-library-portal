import { describe, expect, test } from 'vitest'
import { createMemoryStorage } from '@/shared/lib/storage'
import { addRecord, createJobHistory, HISTORY_KEY, MAX_RECORDS, parseHistory, type JobRecord } from './job-history'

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
