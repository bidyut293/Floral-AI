import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";
import { TextReveal } from "@/components/motion/TextReveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  link?: { href: string; label: string };
  className?: string;
  as?: "h2" | "h3";
}

/** Consistent eyebrow + animated title + optional "view all" link. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  link,
  className,
  as = "h2",
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "flex flex-col items-center")}>
        {eyebrow && (
          <Reveal direction="none" duration={0.7}>
            <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-600">
              <span className="h-px w-7 bg-rose-400" aria-hidden="true" />
              {eyebrow}
            </p>
          </Reveal>
        )}

        <TextReveal
          as={as}
          text={title}
          delay={0.08}
          className="mt-3 font-display text-[clamp(1.9rem,4.4vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink-900"
        />

        {description && (
          <Reveal delay={0.2} duration={0.8}>
            <p className="mt-4 text-base leading-relaxed text-ink-500">{description}</p>
          </Reveal>
        )}
      </div>

      {link && (
        <Reveal delay={0.25} direction="left" distance={24}>
          <Link
            href={link.href}
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-ink-700 transition-colors hover:text-rose-600"
          >
            <span className="link-underline">{link.label}</span>
            <ArrowRight
              className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </Reveal>
      )}
    </div>
  );
}
