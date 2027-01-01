export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="skeleton aspect-[4/5] rounded-none" />
          <div className="space-y-2 p-3">
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-5 w-1/3" />
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="skeleton h-10" />
              <div className="skeleton h-10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
