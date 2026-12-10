import type { Job, JobStatus } from '@/domain/job'

export type Tone = 'neutral' | 'active' | 'success' | 'error'

export interface StatusView {
  label: string
  tone: Tone
}

/** How each API status reads in the UI ("done" is shown as Completed, "running" as In progress). */
export const STATUS_VIEW: Record<JobStatus, StatusView> = {
  queued: { label: 'Queued', tone: 'neutral' },
  running: { label: 'In progress', tone: 'active' },
  done: { label: 'Completed', tone: 'success' },
  failed: { label: 'Failed', tone: 'error' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

/** Whether a value from the API or an SSE event has the shape of a Job. */
export function isJob(value: unknown): value is Job {
  if (typeof value !== 'object' || value === null) return false
  const job = value as Record<string, unknown>
  return (
    typeof job.job_id === 'string' &&
    typeof job.status === 'string' &&
    job.status in STATUS_VIEW &&
    typeof job.progress === 'number'
  )
}

/** Parses the `data` of an SSE `status` event; `null` for anything that is not a job. */
export function parseJobEvent(data: string): Job | null {
  try {
    const value: unknown = JSON.parse(data)
    return isJob(value) ? value : null
  } catch {
    return null
  }
}

/**
 * The newer of two snapshots of the same job. Events and a GET can arrive out of order;
 * progress never decreases and a finished status is final, so the further-along one wins.
 */
export function newerSnapshot(current: Job | undefined, incoming: Job): Job {
  if (!current) return incoming
  const finished = (job: Job) => job.status === 'done' || job.status === 'failed' || job.status === 'cancelled'
  if (finished(current) && !finished(incoming)) return current
  if (!finished(current) && finished(incoming)) return incoming
  return incoming.progress >= current.progress ? incoming : current
}
