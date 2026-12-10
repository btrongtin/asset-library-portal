import { CheckCircle2, Loader2 } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/shared/api/error-message'
import { useStore } from '@/shared/hooks/use-store'
import { useStartJob } from '../api/use-start-job'
import { latestForProduct } from '../core/job-history'
import { jobHistory } from '../job-history-instance'
import { JobProgress } from './JobProgress'

const timeFormat = new Intl.DateTimeFormat('en', { timeStyle: 'short' })

interface StartJobPanelProps {
  productId: string
  productName: string
}

/**
 * Requests a render package for this product: a long-running backend job. The button stays disabled
 * from the click until the backend answers, so one click is one request. The product's latest
 * request is then followed live right here (also after a reload), and the Jobs page lists them all.
 */
export function StartJobPanel({ productId, productName }: StartJobPanelProps) {
  const startJob = useStartJob()
  const accepted = startJob.isSuccess ? startJob.data.job_id : null
  const latest = latestForProduct(useStore(jobHistory), productId)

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
          Ask the studio to prepare a render package of this product. It takes about a minute, and its progress
          shows here.
        </p>
      </div>
      <Button onClick={start} disabled={startJob.isPending} className="self-start">
        {startJob.isPending && <Loader2 aria-hidden className="animate-spin" />}
        {startJob.isPending ? 'Sending request…' : 'Request render package'}
      </Button>
      <div aria-live="polite" className="text-sm empty:hidden">
        {accepted && !startJob.isPending && (
          <p className="flex items-center gap-2">
            <CheckCircle2 aria-hidden className="size-4 text-success" />
            <span>
              Request received, ref <span className="font-mono">{accepted}</span>.
            </span>
          </p>
        )}
        {startJob.isError && !startJob.isPending && <p className="text-error">{errorMessage(startJob.error)}</p>}
      </div>

      {latest && (
        <div className="flex flex-col gap-3 rounded-md border border-rule bg-paper p-4">
          {/* Keyed by request: a new request starts a fresh view instead of reusing the last one's state. */}
          <JobProgress key={latest.id} record={latest}>
            <p className="text-sm font-medium">Latest request</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Requested {timeFormat.format(new Date(latest.startedAt))}
            </p>
          </JobProgress>
        </div>
      )}

      <Link to="/jobs" className="w-fit rounded-sm text-sm font-medium text-signal-strong underline underline-offset-4">
        See all render packages
      </Link>
    </section>
  )
}
