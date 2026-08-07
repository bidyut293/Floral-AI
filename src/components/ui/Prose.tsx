import { cn } from "@/lib/utils";

/**
 * Typographic wrapper for long-form legal / policy copy.
 *
 * Written as descendant selectors rather than @tailwindcss/typography so the
 * project keeps one fewer dependency and the rhythm matches the rest of the
 * design tokens exactly.
 */
export function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-3xl text-[15px] leading-relaxed text-ink-600",
        "[&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-ink-900",
        "[&_h3]:mt-8 [&_h3]:font-display [&_h3]:text-lg [&_h3]:text-ink-800",
        "[&_p]:mt-4",
        "[&_ul]:mt-4 [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:marker:text-rose-400",
        "[&_ol]:mt-4 [&_ol]:space-y-2 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:marker:text-ink-400",
        "[&_a]:text-rose-600 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-rose-700",
        "[&_strong]:font-semibold [&_strong]:text-ink-800",
        "[&_code]:rounded [&_code]:bg-cream-200 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px]",
        className,
      )}
    >
      {children}
    </div>
  );
}
