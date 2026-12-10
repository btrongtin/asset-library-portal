import { Rotate3d } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Frame } from '@/domain/asset'
import { cn } from '@/lib/utils'
import { createViewerController, type ViewerController, type ViewerState } from '../core/viewer-controller'
import { ViewerProgress } from './ViewerProgress'
import { ViewerToolbar } from './ViewerToolbar'
import { useRotateHint } from './use-rotate-hint'

interface ProductViewerProps {
  frames: Frame[]
  productName: string
}

type Progress = Pick<ViewerState, 'loaded' | 'failed' | 'total'>

/** Mounts the canvas viewer. All interaction lives in the controller; React only renders progress and zoom buttons. */
export function ProductViewer({ frames, productName }: ProductViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controllerRef = useRef<ViewerController | null>(null)
  const [progress, setProgress] = useState<Progress>({ loaded: 0, failed: 0, total: frames.length })
  const [scale, setScale] = useState(1)
  // Bumped by Retry: a new controller means a new frame store that fetches every frame again.
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const ready = progress.total > 0 && progress.loaded > 0 && progress.loaded + progress.failed >= progress.total
  const { showHint, onInteract } = useRotateHint(controllerRef, ready, reducedMotion)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // The API gives one size per frame: the controller decodes it small for rotating, full size for zoom.
    const urls = frames.map((frame) => frame.url)
    const controller = createViewerController({
      canvas,
      frames: { low: urls, high: urls },
      label: `Rotate ${productName}`,
      reducedMotion,
      // Only progress and zoom reach React state, and only when they change: dragging never re-renders.
      onState: ({ loaded, failed, total, scale: nextScale }) => {
        setProgress((prev) =>
          prev.loaded === loaded && prev.failed === failed && prev.total === total ? prev : { loaded, failed, total },
        )
        setScale(nextScale)
      },
    })
    controllerRef.current = controller
    return () => {
      controllerRef.current = null
      controller.dispose()
    }
  }, [frames, productName, loadAttempt, reducedMotion])

  return (
    <div className="relative size-full">
      <canvas
        ref={canvasRef}
        onPointerDown={onInteract}
        onKeyDown={onInteract}
        className="absolute inset-0 size-full cursor-grab rounded-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus active:cursor-grabbing"
      />
      {/* A first-time visitor's cue that the image turns; it fades at the first drag or key press. */}
      <p
        aria-hidden
        className={cn(
          'pointer-events-none absolute bottom-3 left-3 inline-flex h-8 items-center gap-1.5 rounded-pill bg-cotton px-3 text-xs font-medium text-ink shadow-card transition-opacity duration-[var(--dur-short)]',
          showHint ? 'opacity-100' : 'opacity-0',
        )}
      >
        <Rotate3d className="size-3.5" />
        {touch ? 'Swipe to rotate 360°' : 'Drag to rotate 360°'}
      </p>
      <ViewerToolbar
        scale={scale}
        onZoomIn={() => controllerRef.current?.zoomIn()}
        onZoomOut={() => controllerRef.current?.zoomOut()}
      />
      <ViewerProgress {...progress} onRetry={() => setLoadAttempt((attempt) => attempt + 1)} />
    </div>
  )
}
