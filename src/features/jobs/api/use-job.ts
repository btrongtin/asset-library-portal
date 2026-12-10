import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { Job } from '@/domain/job'
import { isFinished } from '@/domain/job'
import { phiroApi } from '@/shared/api/phiro-api'
import { newerSnapshot, parseJobEvent } from '../core/job-view'
import { jobHistory } from '../job-history-instance'

export const jobKey = (jobId: string) => ['job', jobId] as const

/**
 * One job: read once with GET, then, while it is queued or running, kept live with Server-Sent
 * Events. The stream closes when the job finishes. A finished job is saved in the job history,
 * because the backend forgets it some minutes later; `final` (that saved snapshot) is shown
 * without asking the API again.
 */
export function useJob(jobId: string, final?: Job) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: jobKey(jobId),
    queryFn: ({ signal }) => phiroApi.getJob(jobId, signal),
    initialData: final,
    staleTime: Infinity,
  })
  const job = query.data
  const live = job !== undefined && !isFinished(job.status)

  useEffect(() => {
    if (job && isFinished(job.status)) jobHistory.saveFinal(job)
  }, [job])

  useEffect(() => {
    if (!live) return
    const source = new EventSource(phiroApi.jobEventsUrl(jobId))
    source.addEventListener('status', (event) => {
      const next = parseJobEvent((event as MessageEvent<string>).data)
      if (!next) return
      queryClient.setQueryData<Job>(jobKey(jobId), (current) => newerSnapshot(current, next))
      if (isFinished(next.status)) source.close()
    })
    // EventSource reconnects by itself after a dropped connection; nothing to do on error.
    return () => source.close()
  }, [live, jobId, queryClient])

  return query
}
