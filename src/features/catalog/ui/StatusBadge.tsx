import { Badge } from '@/components/ui/badge'
import type { AssetStatus } from '@/domain/asset'
import { STATUS_LABEL } from '../core/catalog-filters'

const TONE = {
  approved: 'success',
  review: 'pending',
  draft: 'neutral',
  archived: 'neutral',
} as const satisfies Record<AssetStatus, 'success' | 'pending' | 'neutral'>

export function StatusBadge({ status, className }: { status: AssetStatus; className?: string }) {
  return (
    <Badge tone={TONE[status]} className={className}>
      {STATUS_LABEL[status]}
    </Badge>
  )
}
