import { cn } from '@/lib/utils'

export interface PillOption<T extends string> {
  value: T
  label: string
  /** Shown after the label, e.g. how many items the option shows. */
  count?: number
}

interface PillGroupProps<T extends string> {
  label: string
  value: T
  options: readonly PillOption<T>[]
  onChange: (value: T) => void
}

/** A single-choice filter as a row of toggle buttons; exactly one is pressed. */
export function PillGroup<T extends string>({ label, value, options, onChange }: PillGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-none gap-2">
      {options.map((option) => {
        const pressed = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-9 flex-none items-center gap-1.5 rounded-pill border px-4 text-sm whitespace-nowrap transition-colors duration-[var(--dur-micro)]',
              pressed
                ? 'border-board bg-board font-medium text-board-type'
                : 'border-rule-2 bg-cotton text-ink-2 hover:border-ink-3 hover:text-ink active:bg-paper-2',
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn('tabular-nums', pressed ? 'text-board-type/80' : 'text-ink-3')}>{option.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
