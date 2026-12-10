import { Link } from 'react-router'
import { StateMessage } from '@/components/StateMessage'
import { Button } from '@/components/ui/button'
import { jobHistory } from '@/features/jobs/job-history-instance'
import { JobCard } from '@/features/jobs/ui/JobCard'
import { usePageTitle } from '@/shared/hooks/use-page-title'
import { useStore } from '@/shared/hooks/use-store'

export function JobsPage() {
  usePageTitle('Jobs')
  const records = useStore(jobHistory)

  return (
    <section aria-labelledby="jobs-title" className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="jobs-title" className="text-2xl sm:text-3xl">
            Jobs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Render jobs started from this browser, newest first. Finished jobs stay here until you clear them.
          </p>
        </div>
        {records.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (window.confirm('Remove every job from this list? Jobs still running on the server are not cancelled.'))
                jobHistory.remove(new Set(records.map((r) => r.id)))
            }}
          >
            Clear list
          </Button>
        )}
      </div>

      {records.length === 0 ? (
        <StateMessage
          title="No jobs yet"
          action={
            <Button asChild variant="outline">
              <Link to="/">Open a product</Link>
            </Button>
          }
        >
          Start a render job from a product page, then follow its progress here.
        </StateMessage>
      ) : (
        <ul className="flex flex-col gap-3">
          {records.map((record) => (
            <JobCard key={record.id} record={record} />
          ))}
        </ul>
      )}
    </section>
  )
}
