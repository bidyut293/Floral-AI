import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { processSteps, craftPillars } from "@/lib/data/process";
import { VideoCard } from "@/components/media/VideoCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";

export function ProcessPreview() {
  const preview = processSteps.slice(0, 3);

  return (
    <section className="container-page py-24 lg:py-32">
      <SectionHeading
        eyebrow="How we make it"
        title="Forty minutes for one rose. Eighteen hours for a bouquet."
        description="Nothing here is stamped out by a machine. Here's what actually goes into it, start to finish."
        link={{ href: "/how-we-make", label: "Watch the full process" }}
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {preview.map((step, index) => (
          // Staggered vertical offsets keep the row from reading as a flat strip.
          <Parallax key={step.slug} speed={index === 1 ? 0.16 : 0.06} className="h-full">
            <Reveal delay={index * 0.1} className="h-full">
              <VideoCard step={step} />
              <p className="mt-4 text-sm leading-relaxed text-ink-500">{step.description}</p>
            </Reveal>
          </Parallax>
        ))}
      </div>

      {/* Craft pillars */}
      <RevealGroup className="mt-20 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-border-soft sm:grid-cols-2 lg:grid-cols-4">
        {craftPillars.map((pillar) => (
          <RevealItem key={pillar.title} className="bg-cream-50 p-7">
            <h3 className="font-display text-lg text-ink-800">{pillar.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">{pillar.body}</p>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal delay={0.15} className="mt-10 text-center">
        <Link
          href="/how-we-make"
          className="group inline-flex items-center gap-2 text-sm font-medium text-rose-600"
        >
          <span className="link-underline">See all six steps, with film</span>
          <ArrowRight
            className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </Reveal>
    </section>
  );
}
