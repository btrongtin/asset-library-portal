import { useMutation } from '@tanstack/react-query'
import { phiroApi } from '@/shared/api/phiro-api'
import { jobHistory } from '../job-history-instance'

interface StartJobInput {
  label: string
  productId: string
}

/** Starts a backend job and remembers it for the jobs page once the backend has accepted it. */
export function useStartJob() {
  return useMutation({
    mutationFn: ({ label }: StartJobInput) => phiroApi.createJob(label),
    onSuccess: ({ job_id }, { label, productId }) => {
      jobHistory.add({ id: job_id, label, productId, startedAt: new Date().toISOString() })
    },
  })
}
