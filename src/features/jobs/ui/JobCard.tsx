import { Ban, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { isCancellable } from '@/domain/job'
import { cn } from '@/lib/utils'
import { errorMessage } from '@/shared/api/error-message'
import { ApiError } from '@/shared/api/http'
import { useCancelJob } from '../api/use-cancel-job'
import { useJob } from '../api/use-job'
import type { JobRecord } from '../core/job-history'
import { STATUS_VIEW, type Tone } from '../core/job-view'

const TONE_CLASS: Record<Tone, string> = {
  neutral: 'bg-paper-2 text-ink-2',
  active: 'bg-signal/20 text-signal-strong',
  success: 'bg-success/10 text-success',
  error: 'bg-error/10 text-error',
}

const BAR_CLASS: Record<Tone, string> = {
  neutral: 'bg-ink-3',
  active: 'bg-signal-strong',
  success: 'bg-success',
  error: 'bg-error',
}

const ICON = {
  queued: Clock,
  running: Loader2,
  done: CheckCircle2,
  failed: XCircle,
  cancelled: Ban,
}

const timeFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })

export function JobCard({ record }: { record: JobRecord }) {
  const { data: job, error, isPending, isError, refetch } = useJob(record.id, record.final)
  const cancel = useCancelJob(record.id)

  const onCancel = () =>
    cancel.mutate(undefined, {
      onSuccess: () => toast.success('Cancel request accepted', { description: `${record.id} is cancelled.` }),
      onError: (cancelError) => toast.error('The job could not be cancelled', { description: errorMessage(cancelError) }),
    })

  const view = job ? STATUS_VIEW[job.status] : null
  const Icon = job ? ICON[job.status] : Clock
  const progress = job?.progress ?? 0

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{record.label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            <span className="font-mono">{record.id}</span> · started {timeFormat.format(new Date(record.startedAt))}
            {record.productId && (
              <>
                {' · '}
                <Link to={`/products/${record.productId}`} className="underline underline-offset-2 hover:text-foreground">
                  {record.productId}
                </Link>
              </>
            )}
          </p>
        </div>
        {view && (
          <span
            className={cn('inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-medium', TONE_CLASS[view.tone])}
          >
            <Icon aria-hidden className={cn('size-3.5', job?.status === 'running' && 'animate-spin motion-reduce:animate-none')} />
            {view.label}
          </span>
        )}
      </div>

      {isPending ? (
        <div className="h-2 animate-pulse rounded-pill bg-paper-2" aria-label="Loading job status" role="status" />
      ) : isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-muted-foreground">
            {error instanceof ApiError && error.status === 404
              ? 'The server no longer has this job. It forgets jobs a few minutes after they end, or when it restarts, and this one ended before this page could save its result.'
              : errorMessage(error)}
          </p>
          {!(error instanceof ApiError && error.status === 404) && (
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div
            role="progressbar"
            aria-label={`${record.label} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-valuetext={`${progress}%, ${view?.label ?? ''}`}
            className="h-2 flex-1 overflow-hidden rounded-pill bg-paper-3"
          >
            <div
              className={cn(
                'h-full origin-left transition-transform duration-[var(--dur-short)] ease-out motion-reduce:transition-none',
                view ? BAR_CLASS[view.tone] : 'bg-ink-3',
              )}
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <span className="w-10 text-right font-mono text-sm tabular-nums">{progress}%</span>
          {job && isCancellable(job.status) && (
            <Button variant="outline" size="sm" onClick={onCancel} disabled={cancel.isPending}>
              {cancel.isPending ? 'Cancelling…' : 'Cancel'}
            </Button>
          )}
        </div>
      )}
      {job?.status === 'failed' && job.error && <p className="text-sm text-error">{job.error}</p>}
    </li>
  )
}
