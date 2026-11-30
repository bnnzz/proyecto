export function CatalogSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-savia-border bg-white p-3"
        >
          <div className="aspect-[4/5] w-full animate-pulse rounded-xl bg-savia-sand" />
          <div className="space-y-3 px-2 pb-3 pt-5">
            <div className="h-3 w-24 animate-pulse rounded bg-savia-sand" />
            <div className="h-6 w-2/3 animate-pulse rounded bg-savia-sand" />
            <div className="space-y-1.5">
              <div className="h-3 w-full animate-pulse rounded bg-savia-sand" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-savia-sand" />
            </div>
            <div className="flex items-center justify-between pt-3">
              <div className="h-5 w-20 animate-pulse rounded bg-savia-sand" />
              <div className="h-9 w-28 animate-pulse rounded-full bg-savia-sand" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminTableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4 rounded-xl border border-savia-border/70 bg-savia-cream/60 p-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 animate-pulse rounded-lg bg-savia-sand" />
            <div className="space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-savia-sand" />
              <div className="h-3 w-28 animate-pulse rounded bg-savia-sand" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-6 w-20 animate-pulse rounded-full bg-savia-sand" />
            <div className="h-8 w-16 animate-pulse rounded-lg bg-savia-sand" />
          </div>
        </div>
      ))}
    </div>
  );
}
