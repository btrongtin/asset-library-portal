import { Badge } from '@/components/ui/badge'
import type { AssetStatus } from '@/domain/asset'
import { STATUS_LABEL } from '../core/catalog-filters'

export function StatusBadge({ status, className }: { status: AssetStatus; className?: string }) {
  return (
    <Badge tone={status === 'approved' ? 'success' : 'neutral'} className={className}>
      {STATUS_LABEL[status]}
    </Badge>
  )
}
