import { useEffect, useRef, useState } from 'react'
import type { Frame } from '@/domain/asset'
import { createViewerController, type ViewerController, type ViewerState } from '../core/viewer-controller'
import { ViewerProgress } from './ViewerProgress'
import { ViewerToolbar } from './ViewerToolbar'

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

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // The API gives one size per frame: the controller decodes it small for rotating, full size for zoom.
    const urls = frames.map((frame) => frame.url)
    const controller = createViewerController({
      canvas,
      frames: { low: urls, high: urls },
      label: `Rotate ${productName}`,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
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
  }, [frames, productName, loadAttempt])

  return (
    <div className="relative size-full">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full cursor-grab rounded-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus active:cursor-grabbing"
      />
      <ViewerToolbar
        scale={scale}
        onZoomIn={() => controllerRef.current?.zoomIn()}
        onZoomOut={() => controllerRef.current?.zoomOut()}
      />
      <ViewerProgress {...progress} onRetry={() => setLoadAttempt((attempt) => attempt + 1)} />
    </div>
  )
}
