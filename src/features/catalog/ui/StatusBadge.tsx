import { Badge } from '@/components/ui/badge'
import type { AssetStatus } from '@/domain/asset'

const LABEL: Record<AssetStatus, string> = {
  draft: 'Draft',
  review: 'In review',
  approved: 'Approved',
  archived: 'Archived',
}

export function StatusBadge({ status, className }: { status: AssetStatus; className?: string }) {
  return (
    <Badge tone={status === 'approved' ? 'success' : 'neutral'} className={className}>
      {LABEL[status]}
    </Badge>
  )
}
