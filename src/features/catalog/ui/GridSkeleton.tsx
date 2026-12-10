/** Placeholder cards in the shape of the real ones, shown while the first page loads. */
export function GridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <ul
      aria-hidden
      className="grid grid-cols-2 gap-4 min-[560px]:grid-cols-3 min-[900px]:grid-cols-4 min-[1200px]:grid-cols-5"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse">
          <div className="aspect-square rounded-lg bg-paper-2" />
          <div className="flex h-16 flex-col justify-center gap-2 pt-2">
            <div className="h-3.5 w-3/4 rounded bg-paper-2" />
            <div className="h-3 w-1/2 rounded bg-paper-2" />
          </div>
        </li>
      ))}
    </ul>
  )
}
