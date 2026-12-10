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
      className="group block rounded-lg outline-offset-4"
      aria-label={`${asset.name}, ${asset.project}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-paper-2 shadow-card">
        <img
          src={asset.url}
          alt=""
          width={asset.width}
          height={asset.height}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={cn(
            'size-full object-cover transition-[opacity,transform] duration-[var(--dur-short)] ease-out group-hover:scale-[1.03]',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
        />
        <StatusBadge status={asset.status} className="absolute top-2 left-2 shadow-card" />
      </div>
      <div className="flex h-16 flex-col justify-center gap-1 pt-2">
        <p className="truncate text-sm font-medium">{asset.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {asset.project} · <span className="font-mono">{asset.id}</span>
        </p>
      </div>
    </Link>
  )
})
