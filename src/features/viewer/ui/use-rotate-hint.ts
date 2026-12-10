import { type RefObject, useEffect, useState } from 'react'
import { browserStorage, readJson, writeJson } from '@/shared/lib/storage'
import { NUDGE_STEP_MS, nudgeSteps, ROTATE_LEARNED_KEY } from '../core/intro-nudge'
import type { ViewerController } from '../core/viewer-controller'

const storage = browserStorage()

interface RotateHint {
  /** Show the "Drag to rotate" label. */
  showHint: boolean
  /** Call on the visitor's first drag or key press on the viewer. */
  onInteract: () => void
}

/**
 * Tells a first-time visitor the product turns: a label on the viewer, and one short swing once
 * every frame has loaded (skipped under reduced motion). Both stop at the first drag or key press,
 * and neither comes back once the visitor has turned a product themselves.
 */
export function useRotateHint(
  controllerRef: RefObject<ViewerController | null>,
  ready: boolean,
  reducedMotion: boolean,
): RotateHint {
  const [learned] = useState(() => readJson(storage, ROTATE_LEARNED_KEY, false))
  const [interacted, setInteracted] = useState(false)
  const active = ready && !learned && !interacted

  useEffect(() => {
    if (!active || reducedMotion) return
    const steps = nudgeSteps()
    let index = 0
    const timer = setInterval(() => {
      controllerRef.current?.rotateBy(steps[index])
      index += 1
      if (index === steps.length) clearInterval(timer)
    }, NUDGE_STEP_MS)
    return () => clearInterval(timer)
  }, [active, reducedMotion, controllerRef])

  const onInteract = () => {
    if (interacted) return
    setInteracted(true)
    writeJson(storage, ROTATE_LEARNED_KEY, true)
  }

  return { showHint: ready && !learned && !interacted, onInteract }
}
