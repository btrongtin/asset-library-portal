import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/shared/hooks/use-page-title'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="text-2xl">This page does not exist</h1>
      <p className="text-muted-foreground">The link may be old, or the address mistyped.</p>
      <Button asChild>
        <Link to="/">Back to the catalog</Link>
      </Button>
    </section>
  )
}
