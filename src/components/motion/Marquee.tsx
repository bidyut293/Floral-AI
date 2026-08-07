"use client";

import { cn } from "@/lib/utils";

/**
 * Infinite horizontal ticker.
 *
 * The children are rendered twice and the track is translated by exactly -50%,
 * so the loop point is seamless. The duplicate is aria-hidden so screen readers
 * don't hear the content twice.
 */
export function Marquee({
  children,
  className,
  reverse = false,
  speed = 40,
  pauseOnHover = true,
}: {
  children: React.ReactNode;
  className?: string;
  reverse?: boolean;
  /** Seconds for one full loop. Bigger is slower. */
  speed?: number;
  pauseOnHover?: boolean;
}) {
  return (
    <div className={cn("mask-fade-x group relative flex overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max shrink-0 items-center",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
          pauseOnHover && "group-hover:[animation-play-state:paused]",
        )}
        style={{ animationDuration: `${speed}s` }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
