/**
 * Default route-loading state.
 *
 * Deliberately a shaped skeleton rather than a spinner — it reserves the same
 * space the real page occupies, so nothing jumps when the content arrives.
 */
export default function Loading() {
  return (
    <div className="container-page py-20" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>

      <div className="skeleton h-3 w-40 rounded-full" />
      <div className="skeleton mt-6 h-14 w-3/4 max-w-3xl rounded-lg" />
      <div className="skeleton mt-3 h-14 w-1/2 max-w-xl rounded-lg" />
      <div className="skeleton mt-7 h-4 w-full max-w-2xl rounded-md" />
      <div className="skeleton mt-2 h-4 w-4/5 max-w-xl rounded-md" />

      <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="skeleton aspect-4/5 w-full rounded-[var(--radius-card)]" />
            <div className="skeleton h-4 w-3/4 rounded-md" />
            <div className="skeleton h-3 w-1/2 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
