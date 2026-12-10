import { createStore, type Store } from '@/shared/lib/store'
import { type KeyValueStorage, readJson, writeJson } from '@/shared/lib/storage'

/**
 * The backend can read one job by id but cannot list jobs, so the browser remembers the jobs it
 * started. Status and progress always come from the API; only these fields are stored.
 */
export interface JobRecord {
  id: string
  /** What the job is for, e.g. the product it was started from. */
  label: string
  productId: string | null
  /** ISO time the user started it. */
  startedAt: string
}

export const HISTORY_KEY = 'jobs:history'
/** Oldest records drop off past this, so the page and the request count stay small. */
export const MAX_RECORDS = 30

function isRecord(value: unknown): value is JobRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.label === 'string' &&
    typeof record.startedAt === 'string' &&
    (record.productId === null || typeof record.productId === 'string')
  )
}

/** Records from storage; anything malformed (an older format, a hand edit) is skipped. */
export function parseHistory(value: unknown): JobRecord[] {
  return Array.isArray(value) ? value.filter(isRecord).slice(0, MAX_RECORDS) : []
}

/** Newest first, no duplicate ids, at most MAX_RECORDS. */
export function addRecord(records: JobRecord[], record: JobRecord): JobRecord[] {
  return [record, ...records.filter((r) => r.id !== record.id)].slice(0, MAX_RECORDS)
}

export function removeRecords(records: JobRecord[], ids: ReadonlySet<string>): JobRecord[] {
  return records.filter((r) => !ids.has(r.id))
}

export interface JobHistory extends Store<JobRecord[]> {
  add(record: JobRecord): void
  remove(ids: ReadonlySet<string>): void
}

/** The job list, kept in `storage` so it survives a reload. */
export function createJobHistory(storage: KeyValueStorage): JobHistory {
  const store = createStore(parseHistory(readJson<unknown>(storage, HISTORY_KEY, [])))
  store.subscribe(() => writeJson(storage, HISTORY_KEY, store.get()))
  return {
    ...store,
    add: (record) => store.set((records) => addRecord(records, record)),
    remove: (ids) => store.set((records) => removeRecords(records, ids)),
  }
}
