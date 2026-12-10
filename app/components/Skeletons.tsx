/** Grey placeholder shapes shown while a page part loads. They pulse gently (not with reduced motion). */

const block = "rounded-md bg-chip";

/** Looks like a LocationCard: banner, name, badge and chips. */
export function CardSkeleton() {
  return (
    <div className="flex w-full animate-pulse flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <div className="h-28 bg-chip" />
      <div className="flex flex-col gap-3 p-4">
        <div className={`h-5 w-3/4 ${block}`} />
        <div className={`h-4 w-1/2 ${block}`} />
        <div className={`h-6 w-28 rounded-full bg-chip`} />
        <div className="flex flex-wrap gap-1.5">
          {[16, 20, 12, 20].map((w, i) => (
            <div key={i} className="h-6 rounded-full bg-chip" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Looks like Find a Spot: the filter form, then the results. */
export function FindSkeleton() {
  return (
    <div role="status" className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr] lg:items-start">
      <span className="sr-only">Loading filters…</span>
      <div aria-hidden="true" className="flex animate-pulse flex-col gap-5 rounded-xl border border-line bg-surface p-4 sm:p-5">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div key={row}>
            <div className={`mb-2 h-4 w-24 ${block}`} />
            <div className={`h-11 ${block} rounded-lg`} />
          </div>
        ))}
      </div>
      <div aria-hidden="true">
        <div className={`mb-3 h-8 w-32 ${block}`} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </div>
  );
}
