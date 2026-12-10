import { CheckCircle2, Loader2 } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/shared/api/error-message'
import { useStartJob } from '../api/use-start-job'

interface StartJobPanelProps {
  productId: string
  productName: string
}

/**
 * Requests a render package for this product: a long-running backend job. The button stays disabled
 * from the click until the backend answers, so one click is one request; the answer is shown in
 * place and as a toast.
 */
export function StartJobPanel({ productId, productName }: StartJobPanelProps) {
  const startJob = useStartJob()
  const accepted = startJob.isSuccess ? startJob.data.job_id : null

  const start = () =>
    startJob.mutate(
      { label: productName, productId },
      {
        onSuccess: ({ job_id }) =>
          toast.success('Request received', {
            description: `The render package is queued (ref ${job_id}).`,
          }),
        onError: (error) => toast.error('The request was not sent', { description: errorMessage(error) }),
      },
    )

  return (
    <section aria-labelledby="job-title" className="flex flex-col gap-4 rounded-md border border-rule bg-cotton p-5">
      <div>
        <h2 id="job-title" className="text-xl">
          Render package
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Ask the studio to prepare a render package of this product. It takes about a minute, and you can
          follow it under Renders.
        </p>
      </div>
      <Button onClick={start} disabled={startJob.isPending} className="self-start">
        {startJob.isPending && <Loader2 aria-hidden className="animate-spin" />}
        {startJob.isPending ? 'Sending request…' : 'Request render package'}
      </Button>
      <div aria-live="polite" className="min-h-5 text-sm">
        {accepted && !startJob.isPending && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <CheckCircle2 aria-hidden className="size-4 text-success" />
            <span>
              Request received, ref <span className="font-mono">{accepted}</span>.
            </span>
            <Link to="/jobs" className="rounded-sm font-medium text-signal-strong underline underline-offset-4">
              Track progress
            </Link>
          </p>
        )}
        {startJob.isError && !startJob.isPending && <p className="text-error">{errorMessage(startJob.error)}</p>}
      </div>
    </section>
  )
}
