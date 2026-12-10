import { isFinished, type JobStatus } from '@/domain/job'

/** The jobs page's filter: every job, the ones still moving (queued or running), or the ones that stopped. */
export type JobFilter = 'all' | 'active' | 'finished'

export const JOB_FILTERS: readonly { value: JobFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'finished', label: 'Finished' },
]

/** The filter in the URL (`?show=active`); anything else means all. */
export function readJobFilter(params: URLSearchParams): JobFilter {
  const value = params.get('show')
  return value === 'active' || value === 'finished' ? value : 'all'
}

export function writeJobFilter(filter: JobFilter): URLSearchParams {
  return new URLSearchParams(filter === 'all' ? '' : { show: filter })
}

/**
 * Whether a job shows under a filter. A job whose status is not known (still loading, or forgotten
 * by the server before its result was saved) shows only under "all".
 */
export function matchesJobFilter(status: JobStatus | undefined, filter: JobFilter): boolean {
  if (filter === 'all') return true
  if (status === undefined) return false
  return filter === 'finished' ? isFinished(status) : !isFinished(status)
}

/** How many jobs each filter shows, for the counts on the filter buttons. */
export function countByJobFilter(statuses: readonly (JobStatus | undefined)[]): Record<JobFilter, number> {
  return {
    all: statuses.length,
    active: statuses.filter((status) => matchesJobFilter(status, 'active')).length,
    finished: statuses.filter((status) => matchesJobFilter(status, 'finished')).length,
  }
}
