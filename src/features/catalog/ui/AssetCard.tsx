import { Rotate3d } from 'lucide-react'
import { memo, useState } from 'react'
import { Link } from 'react-router'
import type { Asset } from '@/domain/asset'
import { cn } from '@/lib/utils'
import { StatusBadge } from './StatusBadge'

interface AssetCardProps {
  asset: Asset
}

/** One catalog item. The image box is reserved before the image loads, so nothing jumps. */
export const AssetCard = memo(function AssetCard({ asset }: AssetCardProps) {
  const [loaded, setLoaded] = useState(false)
  return (
    <Link
      to={`/products/${asset.id}`}
      state={{ name: asset.name }}
      // Focus scrolls the card clear of the sticky header and toolbar.
      className="group block scroll-mt-52 scroll-mb-4 rounded-md outline-offset-4 xl:scroll-mt-40"
      aria-label={`${asset.name}, ${asset.project}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-md bg-paper-3">
        <img
          src={asset.url}
          alt=""
          width={asset.width}
          height={asset.height}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={cn(
            'size-full object-cover transition-opacity duration-[var(--dur-short)] ease-out',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
        />
        <StatusBadge status={asset.status} className="absolute top-2 left-2" />
        {/* Shown on hover and keyboard focus: the card itself is the link, so this is a hint, not a second control. */}
        <span
          aria-hidden
          className="absolute bottom-2 left-2 inline-flex h-8 translate-y-1 items-center gap-1.5 rounded-pill bg-cotton px-3 text-xs font-medium whitespace-nowrap text-ink opacity-0 shadow-card transition-[opacity,transform] duration-[var(--dur-short)] ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
        >
          <Rotate3d className="size-3.5" />
          View 360°
        </span>
      </div>
      <div className="flex h-16 flex-col justify-center gap-0.5 pt-2">
        <p className="truncate text-sm font-medium">{asset.name}</p>
        <p className="truncate text-xs text-muted-foreground">{asset.project}</p>
      </div>
    </Link>
  )
})
