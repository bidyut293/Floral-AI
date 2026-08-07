import type { Metadata } from "next";
import { processSteps, craftPillars } from "@/lib/data/process";
import { buildMetadata, breadcrumbSchema, howToSchema } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { VideoCard } from "@/components/media/VideoCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = buildMetadata({
  title: "How We Make It",
  description:
    "Watch how every Floral AI piece is made — choosing yarn, the magic ring, coiling a rose, wiring stems, blocking and wrapping. Six steps, filmed in the studio.",
  path: "/how-we-make",
  keywords: [
    "how to crochet a rose",
    "crochet flower process",
    "handmade crochet video",
    "crochet techniques",
  ],
});

export default function HowWeMakePage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "How We Make", path: "/how-we-make" }]),
          howToSchema(processSteps.map((step) => ({ title: step.title, description: step.description }))),
        ]}
      />

      <PageHeader
        eyebrow="Behind the hook"
        title="Six steps, forty hours, one pair of hands"
        description="Nothing here is stamped out by a machine or assembled from a kit. This is the whole process, in order, including the unglamorous parts that actually make the difference."
        crumbs={[{ name: "How We Make", href: "/how-we-make" }]}
      />

      {/* Steps — alternating layout so the page reads as a story */}
      <section className="container-page space-y-24 py-12 lg:space-y-32">
        {processSteps.map((step, index) => {
          const flipped = index % 2 === 1;

          return (
            <article
              key={step.slug}
              id={step.slug}
              className="scroll-mt-24 grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <Parallax
                speed={0.1}
                className={flipped ? "lg:order-2" : undefined}
              >
                <Reveal direction={flipped ? "left" : "right"} distance={40}>
                  <VideoCard step={step} />
                </Reveal>
              </Parallax>

              <div className={flipped ? "lg:order-1" : undefined}>
                <Reveal delay={0.12}>
                  <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-600">
                    <span className="grid size-8 place-items-center rounded-full border border-rose-300 font-display text-sm">
                      {step.step}
                    </span>
                    Step {step.step} of {processSteps.length}
                  </p>

                  <h2 className="mt-5 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink-900">
                    {step.title}
                  </h2>

                  <p className="mt-5 text-[15px] leading-relaxed text-ink-600 sm:text-base">
                    {step.description}
                  </p>
                </Reveal>
              </div>
            </article>
          );
        })}
      </section>

      {/* Pillars */}
      <section className="border-y border-border-soft bg-cream-100 py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Why it matters"
            title="What we won't compromise on"
            align="center"
          />

          <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
            {craftPillars.map((pillar) => (
              <RevealItem
                key={pillar.title}
                className="rounded-[var(--radius-card)] bg-cream-50 p-6 shadow-[var(--shadow-soft)]"
              >
                <h3 className="font-display text-lg text-ink-800">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{pillar.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="container-page py-20 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.8rem,4vw,2.8rem)] font-semibold leading-tight tracking-[-0.03em] text-ink-900">
            Now you know what goes into it
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-ink-500">
            Have a look at what comes out the other end.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/shop" size="lg">
              Shop the collection
            </ButtonLink>
            <ButtonLink href="/wholesale" variant="outline" size="lg">
              Wholesale enquiries
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
