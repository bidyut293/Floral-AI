import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Wordmark with a small crocheted-rose glyph. The rose spiral is stroked with
 * a dash offset so it can be animated as if it's being stitched on hover.
 */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Floral AI — home"
      className={cn("group/logo inline-flex items-center gap-2.5", className)}
    >
      <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-rose-500 text-cream-50 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/logo:rotate-[18deg] group-hover/logo:scale-105">
        <svg viewBox="0 0 40 40" className="size-6" aria-hidden="true">
          {/* Petals */}
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx="20"
              cy="11"
              rx="6"
              ry="8.5"
              fill="currentColor"
              opacity="0.55"
              transform={`rotate(${angle} 20 20)`}
            />
          ))}
          {/* Coiled centre */}
          <path
            d="M20 20 m0 0 a2 2 0 1 1 -2.6 1.9 a4.6 4.6 0 1 1 5.6 -4.4 a7.2 7.2 0 1 1 -8.4 7.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="[stroke-dasharray:60] [stroke-dashoffset:0] transition-[stroke-dashoffset] duration-700 group-hover/logo:[stroke-dashoffset:60]"
          />
        </svg>
      </span>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[19px] font-semibold tracking-tight text-ink-800">
            Floral<span className="text-rose-500">&nbsp;AI</span>
          </span>
          <span className="mt-0.5 text-[9px] uppercase tracking-[0.22em] text-ink-400">
            Handmade crochet
          </span>
        </span>
      )}
    </Link>
  );
}
