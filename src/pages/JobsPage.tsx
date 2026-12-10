import { usePageTitle } from '@/shared/hooks/use-page-title'

export function JobsPage() {
  usePageTitle('Jobs')
  return <h1 className="text-2xl">Jobs</h1>
}
