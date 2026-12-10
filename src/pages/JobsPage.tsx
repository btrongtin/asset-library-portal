import { Link, useSearchParams } from 'react-router'
import { PillGroup } from '@/components/PillGroup'
import { StateMessage } from '@/components/StateMessage'
import { Button } from '@/components/ui/button'
import { useJobStatuses } from '@/features/jobs/api/use-job-statuses'
import {
  countByJobFilter,
  JOB_FILTERS,
  type JobFilter,
  matchesJobFilter,
  readJobFilter,
  writeJobFilter,
} from '@/features/jobs/core/job-filter'
import { jobHistory } from '@/features/jobs/job-history-instance'
import { JobCard } from '@/features/jobs/ui/JobCard'
import { usePageTitle } from '@/shared/hooks/use-page-title'
import { useStore } from '@/shared/hooks/use-store'

const EMPTY_FILTER_TEXT: Record<Exclude<JobFilter, 'all'>, { title: string; body: string }> = {
  active: { title: 'Nothing in progress', body: 'Every request in this list has finished.' },
  finished: { title: 'Nothing finished yet', body: 'Requests show up here once they complete, are cancelled or fail.' },
}

export function JobsPage() {
  usePageTitle('Render packages')
  const records = useStore(jobHistory)
  const statuses = useJobStatuses(records)
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = readJobFilter(searchParams)
  const counts = countByJobFilter(statuses)
  const options = JOB_FILTERS.map((option) => ({ ...option, count: counts[option.value] }))
  const shown = filter === 'all' ? null : EMPTY_FILTER_TEXT[filter]

  return (
    <section aria-labelledby="jobs-title" className="mx-auto flex max-w-3xl flex-col gap-6 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="jobs-title" className="text-display leading-[1.08]">
            Render packages
          </h1>
          <p className="mt-3 text-base text-ink-2">
            Requests from this browser, newest first. Finished ones stay until you clear the list.
          </p>
        </div>
      </div>

      {records.length === 0 ? (
        <StateMessage
          title="No render packages yet"
          action={
            <Button asChild variant="outline">
              <Link to="/">Browse the catalog</Link>
            </Button>
          }
        >
          Open a product and request a render package, then follow its progress here.
        </StateMessage>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PillGroup
              label="Show"
              value={filter}
              options={options}
              onChange={(next) => setSearchParams(writeJobFilter(next), { replace: true, preventScrollReset: true })}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (window.confirm('Remove every request from this list? Packages still being prepared are not cancelled.'))
                  jobHistory.remove(new Set(records.map((r) => r.id)))
              }}
            >
              Clear list
            </Button>
          </div>

          {shown && counts[filter] === 0 && <StateMessage title={shown.title}>{shown.body}</StateMessage>}
          {/* Cards outside the filter are hidden, not unmounted: they keep following their job, so a
              running one that finishes moves to "Finished" by itself. */}
          <ul className="flex flex-col gap-3">
            {records.map((record, index) => (
              <JobCard key={record.id} record={record} hidden={!matchesJobFilter(statuses[index], filter)} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
