import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FilterSelectProps<T extends string> {
  label: string
  allLabel: string
  value: T | ''
  options: readonly { value: T; label: string }[]
  onChange: (value: T | '') => void
}

/** A native select: keyboard and screen readers work as usual, and phones open their own picker. */
export function FilterSelect<T extends string>({ label, allLabel, value, options, onChange }: FilterSelectProps<T>) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T | '')}
        className={cn(
          'h-9 w-full appearance-none truncate rounded-pill border bg-cotton pr-9 pl-4 text-sm transition-colors duration-[var(--dur-micro)] hover:border-ink-3 focus-visible:outline-2',
          value ? 'border-signal-strong font-medium text-ink' : 'border-rule-2 text-ink-2',
        )}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </label>
  )
}
