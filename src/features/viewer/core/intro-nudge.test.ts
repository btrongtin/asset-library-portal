import { describe, expect, it } from 'vitest'
import { nudgeSteps } from './intro-nudge'

function positions(steps: number[]): number[] {
  let at = 0
  return steps.map((step) => (at += step))
}

describe('nudgeSteps', () => {
  it('ends on the frame it started on', () => {
    expect(nudgeSteps().reduce((sum, step) => sum + step, 0)).toBe(0)
    expect(nudgeSteps(5).reduce((sum, step) => sum + step, 0)).toBe(0)
  })

  it('swings to `reach` frames on each side of the start, one frame at a time', () => {
    const steps = nudgeSteps(3)
    expect(steps.every((step) => Math.abs(step) === 1)).toBe(true)
    expect(Math.max(...positions(steps))).toBe(3)
    expect(Math.min(...positions(steps))).toBe(-3)
    expect(steps).toHaveLength(12)
  })
})
