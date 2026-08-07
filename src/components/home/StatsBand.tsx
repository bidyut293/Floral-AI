"use client";

import { AnimatedCounter } from "@/components/motion/AnimatedCounter";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

const STATS = [
  { value: 1200, suffix: "+", label: "Orders delivered", detail: "across 18 states" },
  { value: 4.9, decimals: 1, suffix: "/5", label: "Average rating", detail: "from 1,400 reviews" },
  { value: 100, suffix: "%", label: "Handmade", detail: "nothing machine-produced" },
  { value: 48, suffix: "h", label: "Reply time", detail: "on wholesale enquiries" },
];

export function StatsBand() {
  return (
    <section className="relative overflow-hidden bg-ink-800 py-20 text-cream-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='14' viewBox='0 0 28 14'%3E%3Cpath d='M0 7 Q7 -1 14 7 Q21 15 28 7' fill='none' stroke='%23fdfaf5' stroke-width='1.5'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
        }}
      />

      <div className="container-page relative">
        <Reveal direction="none">
          <p className="text-center text-[11px] uppercase tracking-[0.24em] text-cream-200/50">
            The numbers, honestly
          </p>
        </Reveal>

        <RevealGroup className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-4" stagger={0.1}>
          {STATS.map((stat) => (
            <RevealItem key={stat.label} className="text-center">
              <p className="font-display text-[clamp(2.4rem,5vw,3.6rem)] font-semibold leading-none tracking-tight text-cream-50">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={stat.decimals ?? 0}
                />
              </p>
              <p className="mt-3 text-sm font-medium text-cream-100">{stat.label}</p>
              <p className="mt-0.5 text-xs text-cream-200/50">{stat.detail}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
