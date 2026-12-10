import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Job } from '@/domain/job'
import { phiroApi } from '@/shared/api/phiro-api'
import { newerSnapshot } from '../core/job-view'
import { jobKey } from './use-job'

export function useCancelJob(jobId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => phiroApi.cancelJob(jobId),
    onSuccess: (job) => queryClient.setQueryData<Job>(jobKey(jobId), (current) => newerSnapshot(current, job)),
  })
}
