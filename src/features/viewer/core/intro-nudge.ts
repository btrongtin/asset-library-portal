/**
 * The one-time "it turns" hint: once the frames have loaded, the product swings a few frames one way,
 * past the start the other way, and back to where it began, so a first-time visitor sees it can rotate.
 */

/** Time between two frames of the swing; 12 steps take about a second. */
export const NUDGE_STEP_MS = 90

/** Remembered once the visitor has turned a product themselves: they no longer need the hint. */
export const ROTATE_LEARNED_KEY = 'viewer:rotate-learned'

/**
 * Frame steps for the swing: `reach` frames forward, 2·reach back, `reach` forward again.
 * The steps add up to 0, so the product ends on the frame it started on.
 */
export function nudgeSteps(reach = 3): number[] {
  return [...Array<number>(reach).fill(1), ...Array<number>(2 * reach).fill(-1), ...Array<number>(reach).fill(1)]
}
