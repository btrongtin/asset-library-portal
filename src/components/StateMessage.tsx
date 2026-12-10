import type { ReactNode } from 'react'

interface StateMessageProps {
  title: string
  children?: ReactNode
  action?: ReactNode
  role?: 'alert' | 'status'
}

/** The shared look of empty and error states: what happened, then what to do next. */
export function StateMessage({ title, children, action, role = 'status' }: StateMessageProps) {
  return (
    <div role={role} className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
      <h2 className="text-lg">{title}</h2>
      {children && <p className="text-sm text-muted-foreground">{children}</p>}
      {action}
    </div>
  )
}
