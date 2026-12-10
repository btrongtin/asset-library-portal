import { Link } from 'react-router'
import type { JobRecord } from '../core/job-history'
import { JobProgress } from './JobProgress'

const timeFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })

interface JobCardProps {
  record: JobRecord
  /** Outside the page's filter: hidden, but still following its job. */
  hidden?: boolean
}

export function JobCard({ record, hidden = false }: JobCardProps) {
  return (
    <li hidden={hidden} className="flex flex-col gap-4 rounded-md border border-rule bg-cotton p-5">
      <JobProgress record={record}>
        <p className="truncate text-base font-medium">{record.label}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Requested {timeFormat.format(new Date(record.startedAt))}</span>
          {record.productId && (
            <Link to={`/products/${record.productId}`} className="rounded-sm underline underline-offset-2 hover:text-foreground">
              {record.productId}
            </Link>
          )}
          <span>
            Ref <span className="font-mono">{record.id}</span>
          </span>
        </p>
      </JobProgress>
    </li>
  )
}
