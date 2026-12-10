import { useQueries } from '@tanstack/react-query'
import type { Job, JobStatus } from '@/domain/job'
import { phiroApi } from '@/shared/api/phiro-api'
import type { JobRecord } from '../core/job-history'
import { jobKey } from './use-job'

/**
 * The current status of every listed job, read from the query cache that each JobCard keeps live.
 * It never fetches by itself (`enabled: false`): the cards do the GET and the SSE stream.
 */
export function useJobStatuses(records: readonly JobRecord[]): (JobStatus | undefined)[] {
  return useQueries({
    queries: records.map((record) => ({
      queryKey: jobKey(record.id),
      queryFn: ({ signal }: { signal: AbortSignal }): Promise<Job> => phiroApi.getJob(record.id, signal),
      initialData: record.final,
      staleTime: Infinity,
      enabled: false,
    })),
    combine: (results) => results.map((result) => result.data?.status),
  })
}
