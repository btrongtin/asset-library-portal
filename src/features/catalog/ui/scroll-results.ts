/** Space between the stuck toolbar and the first row: the section gap minus the toolbar's negative margin. */
const GAP_BELOW_TOOLBAR = 12

/**
 * After a new search or filter, keep the sticky toolbar where it is and bring the first row of the new
 * results up under it. Does nothing when the results already start below the toolbar (near the top of the page).
 */
export function revealResultsStart(results: HTMLElement, toolbar: HTMLElement): void {
  const stuckBottom = parseFloat(getComputedStyle(toolbar).top) + toolbar.offsetHeight
  const target = results.getBoundingClientRect().top + window.scrollY - stuckBottom - GAP_BELOW_TOOLBAR
  if (window.scrollY > target) window.scrollTo({ top: target, behavior: 'instant' })
}
