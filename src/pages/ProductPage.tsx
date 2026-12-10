import { ArrowLeft, Move3d } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { StateMessage } from '@/components/StateMessage'
import { Button } from '@/components/ui/button'
import { StartJobPanel } from '@/features/jobs/ui/StartJobPanel'
import { useProductFrames } from '@/features/viewer/api/use-product-frames'
import { ProductViewer } from '@/features/viewer/ui/ProductViewer'
import { ApiError } from '@/shared/api/http'
import { errorMessage } from '@/shared/api/error-message'
import { usePageTitle } from '@/shared/hooks/use-page-title'

/** The catalog passes the name along; the API has no endpoint for one asset, so a direct link shows the id. */
function nameFromState(state: unknown): string | null {
  if (typeof state === 'object' && state !== null && 'name' in state && typeof state.name === 'string') return state.name
  return null
}

export function ProductPage() {
  const { productId = '' } = useParams()
  const location = useLocation()
  const catalogName = nameFromState(location.state)
  const name = catalogName ?? productId
  usePageTitle(name)
  const { data, error, isPending, isError, refetch } = useProductFrames(productId)

  return (
    <article className="flex flex-col gap-6">
      <Link
        to="/"
        onClick={(event) => {
          // Opened from the catalog (only the catalog passes the name): go back, so its scroll
          // position and filters are kept. From anywhere else (Jobs, a shared link), go to the catalog.
          if (catalogName !== null) {
            event.preventDefault()
            history.back()
          }
        }}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" /> Catalog
      </Link>

      {isError && error instanceof ApiError && error.status === 404 ? (
        <StateMessage role="alert" title="This product does not exist" action={<Button asChild><Link to="/">Back to the catalog</Link></Button>}>
          No product has the id <span className="font-mono">{productId}</span>.
        </StateMessage>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,calc(100dvh-10rem))_24rem] lg:items-start lg:justify-center lg:gap-12">
          {/* The viewer and the panel sit together, centred; the viewer column is as wide as the screen is tall. */}
          {/* Square, and never taller than the screen below the header, so the whole product is in view. */}
          <div className="stage relative aspect-square w-[min(100%,calc(100dvh-10rem))] justify-self-center overflow-hidden rounded-md border border-rule">
            {isPending ? (
              <div className="absolute inset-0 animate-pulse bg-paper-2" aria-label="Loading the 360° view" role="status" />
            ) : isError ? (
              <StateMessage role="alert" title="The 360° view could not be loaded" action={<Button onClick={() => void refetch()}>Try again</Button>}>
                {errorMessage(error)}
              </StateMessage>
            ) : (
              <ProductViewer frames={data.frames} productName={name} />
            )}
          </div>

          <div className="flex flex-col gap-5">
            <header>
              <h1 className="text-3xl leading-tight sm:text-4xl">{name}</h1>
              {catalogName !== null && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Product ID <span className="font-mono text-ink-2">{productId}</span>
                </p>
              )}
              <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
                <Move3d aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  Drag to turn the product, pinch or scroll to zoom. With the keyboard: focus the image, then use the
                  arrow keys and + / −.
                </span>
              </p>
              {data && <p className="mt-2 text-xs text-muted-foreground tabular-nums">{data.frames.length} angles, 10° apart</p>}
            </header>
            <StartJobPanel productId={productId} productName={name} />
          </div>
        </div>
      )}
    </article>
  )
}
