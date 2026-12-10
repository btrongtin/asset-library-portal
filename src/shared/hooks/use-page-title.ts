import { useEffect } from 'react'

/** Sets the tab title for the current page. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Asset Library`
  }, [title])
}
