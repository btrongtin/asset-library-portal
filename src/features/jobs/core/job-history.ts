import { isFinished, type Job } from '@/domain/job'
import { createStore, type Store } from '@/shared/lib/store'
import { type KeyValueStorage, readJson, writeJson } from '@/shared/lib/storage'
import { isJob } from './job-view'

/**
 * The backend can read one job by id but cannot list jobs, so the browser remembers the jobs it
 * started. Status and progress come from the API while a job runs. The backend forgets a job some
 * minutes after it ends, so its finished snapshot is kept here, and that job stays on screen.
 */
export interface JobRecord {
  id: string
  /** What the job is for, e.g. the product it was started from. */
  label: string
  productId: string | null
  /** ISO time the user started it. */
  startedAt: string
  /** The job as the API last reported it, once finished. A finished job never changes again. */
  final?: Job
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

function isFinalJob(value: unknown): value is Job {
  return isJob(value) && isFinished(value.status)
}

/** Records from storage; anything malformed (an older format, a hand edit) is skipped. */
export function parseHistory(value: unknown): JobRecord[] {
  if (!Array.isArray(value)) return []
  return value
    .filter(isRecord)
    .slice(0, MAX_RECORDS)
    .map(({ final, ...record }) => (isFinalJob(final) ? { ...record, final } : record))
}

/** Newest first, no duplicate ids, at most MAX_RECORDS. */
export function addRecord(records: JobRecord[], record: JobRecord): JobRecord[] {
  return [record, ...records.filter((r) => r.id !== record.id)].slice(0, MAX_RECORDS)
}

export function removeRecords(records: JobRecord[], ids: ReadonlySet<string>): JobRecord[] {
  return records.filter((r) => !ids.has(r.id))
}

/** The newest request for a product (records are newest first), or `null` if it has none. */
export function latestForProduct(records: readonly JobRecord[], productId: string): JobRecord | null {
  return records.find((r) => r.productId === productId) ?? null
}

/** Stores a finished job's snapshot on its record. Returns `records` itself when nothing changes. */
export function saveFinal(records: JobRecord[], job: Job): JobRecord[] {
  if (!isFinished(job.status)) return records
  const index = records.findIndex((r) => r.id === job.job_id)
  const current = records[index]
  if (!current || (current.final?.status === job.status && current.final.progress === job.progress)) return records
  return records.with(index, { ...current, final: job })
}

export interface JobHistory extends Store<JobRecord[]> {
  add(record: JobRecord): void
  remove(ids: ReadonlySet<string>): void
  saveFinal(job: Job): void
}

/** The job list, kept in `storage` so it survives a reload. */
export function createJobHistory(storage: KeyValueStorage): JobHistory {
  const store = createStore(parseHistory(readJson<unknown>(storage, HISTORY_KEY, [])))
  store.subscribe(() => writeJson(storage, HISTORY_KEY, store.get()))
  return {
    ...store,
    add: (record) => store.set((records) => addRecord(records, record)),
    remove: (ids) => store.set((records) => removeRecords(records, ids)),
    saveFinal: (job) => store.set((records) => saveFinal(records, job)),
  }
}
