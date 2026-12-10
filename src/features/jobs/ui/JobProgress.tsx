import { Ban, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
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

// The same tints as the catalog's status badges: amber while moving, green when done.
const TONE_CLASS: Record<Tone, string> = {
  neutral: 'bg-paper-2 text-ink-2',
  active: 'bg-pending-tint text-pending',
  success: 'bg-success-tint text-success',
  error: 'bg-error/10 text-error',
}

const BAR_CLASS: Record<Tone, string> = {
  neutral: 'bg-ink-3',
  active: 'bg-signal',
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

interface JobProgressProps {
  record: JobRecord
  /** What the request is, shown left of the status badge. */
  children: ReactNode
}

/**
 * One request followed live: its status badge, progress bar and Cancel button. Used by the cards on
 * the Jobs page and by the product page for its latest request.
 */
export function JobProgress({ record, children }: JobProgressProps) {
  const { data: job, error, isPending, isError, refetch } = useJob(record.id, record.final)
  const cancel = useCancelJob(record.id)

  const onCancel = () =>
    cancel.mutate(undefined, {
      onSuccess: () =>
        toast.success('Cancel request received', { description: `The render package for ${record.label} is cancelled.` }),
      onError: (cancelError) => toast.error('The request could not be cancelled', { description: errorMessage(cancelError) }),
    })

  const view = job ? STATUS_VIEW[job.status] : null
  const Icon = job ? ICON[job.status] : Clock
  const progress = job?.progress ?? 0

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">{children}</div>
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
        <div className="h-2 animate-pulse rounded-pill bg-paper-2" aria-label="Loading the request's status" role="status" />
      ) : isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-muted-foreground">
            {error instanceof ApiError && error.status === 404
              ? 'This request expired on the server before its result was saved here. The server forgets requests a few minutes after they end, or when it restarts.'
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
    </>
  )
}
