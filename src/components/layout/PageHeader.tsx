import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";
import { TextReveal } from "@/components/motion/TextReveal";

export interface Crumb {
  name: string;
  href: string;
}

/** Breadcrumb + animated title used at the top of every inner page. */
export function PageHeader({
  title,
  description,
  crumbs = [],
  eyebrow,
  className,
  children,
}: {
  title: string;
  description?: string;
  crumbs?: Crumb[];
  eyebrow?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className={cn("container-page pb-10 pt-14 lg:pt-20", className)}>
      {crumbs.length > 0 && (
        <Reveal direction="none" duration={0.6}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-xs text-ink-400">
              <li>
                <Link href="/" className="transition-colors hover:text-rose-600">
                  Home
                </Link>
              </li>
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <li key={crumb.href} className="flex items-center gap-1">
                    <ChevronRight className="size-3" aria-hidden="true" />
                    {isLast ? (
                      <span className="text-ink-600" aria-current="page">
                        {crumb.name}
                      </span>
                    ) : (
                      <Link href={crumb.href} className="transition-colors hover:text-rose-600">
                        {crumb.name}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </Reveal>
      )}

      {eyebrow && (
        <Reveal direction="none" delay={0.05}>
          <p className="mt-6 flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-600">
            <span className="h-px w-7 bg-rose-400" aria-hidden="true" />
            {eyebrow}
          </p>
        </Reveal>
      )}

      <TextReveal
        as="h1"
        text={title}
        delay={0.08}
        className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,5.5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink-900"
      />

      {description && (
        <Reveal delay={0.2}>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">
            {description}
          </p>
        </Reveal>
      )}

      {children && (
        <Reveal delay={0.28}>
          <div className="mt-8">{children}</div>
        </Reveal>
      )}
    </header>
  );
}
