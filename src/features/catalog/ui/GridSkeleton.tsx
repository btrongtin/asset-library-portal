/** Placeholder cards in the shape and columns of the real ones (see columnsFor), shown while the first page loads. */
export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <ul
      aria-hidden
      className="grid grid-cols-2 gap-4 min-[408px]:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]"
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
