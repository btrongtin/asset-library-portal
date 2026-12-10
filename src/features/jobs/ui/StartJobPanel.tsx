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
 * Starts a long-running render job for this product. The button stays disabled from the click
 * until the backend answers, so one click is one job; the answer is shown in place and as a toast.
 */
export function StartJobPanel({ productId, productName }: StartJobPanelProps) {
  const startJob = useStartJob()
  const accepted = startJob.isSuccess ? startJob.data.job_id : null

  const start = () =>
    startJob.mutate(
      { label: `Render ${productName}`, productId },
      {
        onSuccess: ({ job_id }) =>
          toast.success('Job accepted', {
            description: `The backend queued ${job_id}.`,
          }),
        onError: (error) => toast.error('The job was not started', { description: errorMessage(error) }),
      },
    )

  return (
    <section aria-labelledby="job-title" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-card">
      <div>
        <h2 id="job-title" className="text-base">
          Render job
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ask the studio backend to render this product. It takes about a minute; you can follow it on the Jobs page.
        </p>
      </div>
      <Button onClick={start} disabled={startJob.isPending} className="self-start">
        {startJob.isPending && <Loader2 aria-hidden className="animate-spin" />}
        {startJob.isPending ? 'Sending…' : 'Start render job'}
      </Button>
      <div aria-live="polite" className="min-h-5 text-sm">
        {accepted && !startJob.isPending && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <CheckCircle2 aria-hidden className="size-4 text-success" />
            <span>
              Accepted as <span className="font-mono">{accepted}</span>.
            </span>
            <Link to="/jobs" className="font-medium text-signal-strong underline underline-offset-4">
              View job status
            </Link>
          </p>
        )}
        {startJob.isError && !startJob.isPending && <p className="text-error">{errorMessage(startJob.error)}</p>}
      </div>
    </section>
  )
}
