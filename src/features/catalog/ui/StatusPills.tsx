import { PillGroup, type PillOption } from '@/components/PillGroup'
import type { AssetStatus } from '@/domain/asset'
import { ASSET_STATUSES, STATUS_LABEL } from '../core/catalog-filters'

interface StatusPillsProps {
  value: AssetStatus | ''
  onChange: (value: AssetStatus | '') => void
}

const OPTIONS: readonly PillOption<AssetStatus | ''>[] = [
  { value: '', label: 'All statuses' },
  ...ASSET_STATUSES.map((status) => ({ value: status, label: STATUS_LABEL[status] })),
]

/** The catalog's status filter; "All statuses" clears it. */
export function StatusPills({ value, onChange }: StatusPillsProps) {
  return <PillGroup label="Status" value={value} options={OPTIONS} onChange={onChange} />
}
