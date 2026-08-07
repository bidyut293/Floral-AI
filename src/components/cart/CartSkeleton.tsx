/** Shown while the persisted cart is read out of localStorage. */
export function CartSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your bag…</span>

      <div className="space-y-6">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex gap-6 border-b border-border-soft pb-6">
            <div className="skeleton size-24 shrink-0 rounded-xl sm:size-32" />
            <div className="flex-1 space-y-3 py-1">
              <div className="skeleton h-5 w-2/3 rounded-md" />
              <div className="skeleton h-3.5 w-1/4 rounded-md" />
              <div className="skeleton h-3.5 w-1/3 rounded-md" />
              <div className="flex justify-between pt-4">
                <div className="skeleton h-9 w-24 rounded-full" />
                <div className="skeleton h-6 w-20 rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[var(--radius-card)] bg-cream-100 p-6">
        <div className="skeleton h-6 w-36 rounded-md" />
        <div className="mt-6 space-y-3">
          <div className="skeleton h-4 w-full rounded-md" />
          <div className="skeleton h-4 w-full rounded-md" />
          <div className="skeleton h-7 w-full rounded-md" />
        </div>
        <div className="skeleton mt-6 h-14 w-full rounded-full" />
      </div>
    </div>
  );
}
