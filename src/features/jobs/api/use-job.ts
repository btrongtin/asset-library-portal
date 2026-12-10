import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { Job } from '@/domain/job'
import { isFinished } from '@/domain/job'
import { phiroApi } from '@/shared/api/phiro-api'
import { newerSnapshot, parseJobEvent } from '../core/job-view'

export const jobKey = (jobId: string) => ['job', jobId] as const

/**
 * One job: read once with GET (so a finished job still shows after a reload), then, while it is
 * queued or running, kept live with Server-Sent Events. The stream closes when the job finishes.
 */
export function useJob(jobId: string) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: jobKey(jobId),
    queryFn: ({ signal }) => phiroApi.getJob(jobId, signal),
    staleTime: Infinity,
  })
  const live = query.data !== undefined && !isFinished(query.data.status)

  useEffect(() => {
    if (!live) return
    const source = new EventSource(phiroApi.jobEventsUrl(jobId))
    source.addEventListener('status', (event) => {
      const job = parseJobEvent((event as MessageEvent<string>).data)
      if (!job) return
      queryClient.setQueryData<Job>(jobKey(jobId), (current) => newerSnapshot(current, job))
      if (isFinished(job.status)) source.close()
    })
    // EventSource reconnects by itself after a dropped connection; nothing to do on error.
    return () => source.close()
  }, [live, jobId, queryClient])

  return query
}
