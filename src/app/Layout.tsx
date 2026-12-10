import { NavLink, Outlet, ScrollRestoration } from 'react-router'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/', label: 'Catalog', end: true },
  { to: '/jobs', label: 'Jobs', end: false },
]

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[var(--z-toast)] focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-[var(--z-sticky)] border-b border-rule bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[var(--container)] items-center justify-between gap-4 px-[var(--gutter)]">
          <NavLink to="/" className="flex items-baseline gap-2 rounded-sm">
            <span className="font-heading text-xl font-medium">Asset Library</span>
          </NavLink>
          <nav aria-label="Main">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'relative inline-flex h-14 items-center px-3 text-sm transition-colors duration-[var(--dur-micro)] hover:text-ink',
                        'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-signal after:opacity-0',
                        isActive ? 'font-medium text-ink after:opacity-100' : 'text-ink-3',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-[var(--container)] flex-1 px-[var(--gutter)] py-6">
        <Outlet />
      </main>
      {/* Back from a product returns to the same place in the catalog. */}
      <ScrollRestoration />
    </div>
  )
}
