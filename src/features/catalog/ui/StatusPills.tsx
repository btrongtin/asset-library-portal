import type { AssetStatus } from '@/domain/asset'
import { cn } from '@/lib/utils'
import { ASSET_STATUSES, STATUS_LABEL } from '../core/catalog-filters'

interface StatusPillsProps {
  value: AssetStatus | ''
  onChange: (value: AssetStatus | '') => void
}

const OPTIONS: readonly { value: AssetStatus | ''; label: string }[] = [
  { value: '', label: 'All statuses' },
  ...ASSET_STATUSES.map((status) => ({ value: status, label: STATUS_LABEL[status] })),
]

/** The status filter as a row of toggle buttons: one is always pressed, and "All statuses" clears it. */
export function StatusPills({ value, onChange }: StatusPillsProps) {
  return (
    <div role="group" aria-label="Status" className="flex flex-none gap-2">
      {OPTIONS.map((option) => {
        const pressed = option.value === value
        return (
          <button
            key={option.value || 'all'}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-9 flex-none rounded-pill border px-4 text-sm whitespace-nowrap transition-colors duration-[var(--dur-micro)]',
              pressed
                ? 'border-board bg-board font-medium text-board-type'
                : 'border-rule-2 bg-cotton text-ink-2 hover:border-ink-3 hover:text-ink active:bg-paper-2',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
