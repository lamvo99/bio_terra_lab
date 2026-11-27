export default function Loading() {
  return (
    <div className="container-page py-16" aria-busy="true" aria-live="polite">
      <div className="h-3 w-24 animate-pulse rounded bg-cream" />
      <div className="mt-5 h-10 w-2/3 max-w-xl animate-pulse rounded bg-cream" />
      <div className="mt-3 h-4 w-1/2 max-w-md animate-pulse rounded bg-cream" />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-md border border-border">
            <div className="aspect-[4/3] animate-pulse bg-cream" />
            <div className="space-y-2 p-5">
              <div className="h-3 w-20 animate-pulse rounded bg-cream" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-cream" />
              <div className="h-3 w-full animate-pulse rounded bg-cream" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading content…</span>
    </div>
  );
}
