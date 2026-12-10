export type JobStatus = 'queued' | 'running' | 'done' | 'failed' | 'cancelled'

/** A long-running job, as `GET /api/jobs/{id}` and each SSE `status` event return it. */
export interface Job {
  job_id: string
  status: JobStatus
  /** 0–100, never decreases. */
  progress: number
  created_at: string
  /** Set only on a `failed` job. */
  error: string | null
}

export interface JobCreated {
  job_id: string
}

/** A job that has stopped changing: the UI closes its stream and keeps showing it. */
export function isFinished(status: JobStatus): boolean {
  return status === 'done' || status === 'failed' || status === 'cancelled'
}

/** A job the user can still cancel. */
export function isCancellable(status: JobStatus): boolean {
  return status === 'queued' || status === 'running'
}
