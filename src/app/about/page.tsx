import type { Metadata } from "next";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { craftPillars } from "@/lib/data/process";
import { PageHeader } from "@/components/layout/PageHeader";
import { CrochetArt } from "@/components/art/CrochetArt";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";

export const metadata: Metadata = buildMetadata({
  title: "Our Story",
  description:
    "Floral AI is a family-run crochet studio founded by Pratima Samanta, with Bidyut Samanta as co-founder. The story behind the studio, the materials we use and why everything is still made by hand.",
  path: "/about",
  keywords: [
    "about Floral AI",
    "handmade crochet studio India",
    "crochet artist story",
    "Pratima Samanta",
    "Bidyut Samanta",
  ],
});

const TIMELINE = [
  {
    year: "2021",
    title: "One hook, one bouquet",
    body: "It started with a dozen red roses made as a birthday gift, because real ones would have been dead in a week. Someone asked where they came from. Then someone else did.",
  },
  {
    year: "2022",
    title: "The first hundred orders",
    body: "Instagram did what Instagram does. We spent that year learning the difference between making one of something and making a hundred of it consistently.",
  },
  {
    year: "2023",
    title: "Beyond flowers",
    body: "Keychains, hair clips, table mats and scarves. Different stitches, different yarns, same principle — if it can't be made properly by hand, we don't make it.",
  },
  {
    year: "2024",
    title: "Wholesale begins",
    body: "Boutiques and event planners started asking for volume. We built a tiered pricing structure that works for them without cutting corners on the work.",
  },
  {
    year: "Today",
    title: "Still made by hand",
    body: "Every piece on this site is still worked start to finish by the same pair of hands. That's the constraint, and it's the point.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Our Story", path: "/about" }])} />

      <PageHeader
        eyebrow="Our story"
        title="It started with roses that wouldn't wilt"
        description="Floral AI is a small handmade crochet studio in India. No factory, no machines, no outsourcing — just yarn, a hook, and a lot of hours."
        crumbs={[{ name: "Our Story", href: "/about" }]}
      />

      {/* Opening spread */}
      <section className="container-page grid items-center gap-12 py-12 lg:grid-cols-2 lg:gap-16">
        <Reveal direction="right">
          <div className="space-y-5 text-[15px] leading-relaxed text-ink-600 sm:text-base">
            <p>
              The first bouquet was a birthday present. Real roses felt wasteful — beautiful for
              four days, then bin-bound — so the alternative was to make a dozen that would still be
              there in ten years.
            </p>
            <p>
              They took about eighteen hours. The person who received them put them on a shelf, and
              they&rsquo;re still on that shelf. That&rsquo;s the whole idea, really: an object
              worth keeping, made slowly enough to deserve it.
            </p>
            <p>
              What&rsquo;s grown since then is the range, not the method. Every rose is still coiled
              from a single strip. Every stem is still wrapped by hand. We&rsquo;ve turned down work
              that would have required changing that, and we&rsquo;d do it again.
            </p>
          </div>
        </Reveal>

        <Parallax speed={0.14}>
          <Reveal direction="left" delay={0.1}>
            <div className="overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-float)]">
              <CrochetArt
                art={{ kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] }}
                seed="about-hero"
                label="A hand-crocheted bouquet of red roses in a cream cone wrap"
                className="w-full"
              />
            </div>
          </Reveal>
        </Parallax>
      </section>

      {/* Numbers */}
      <section className="bg-ink-800 py-16 text-cream-100">
        <div className="container-page">
          <RevealGroup className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {[
              { value: 1200, suffix: "+", label: "Pieces made" },
              { value: 18, suffix: "", label: "States shipped to" },
              { value: 40, suffix: "h", label: "For one scarf" },
              { value: 0, suffix: "", label: "Machines involved" },
            ].map((stat) => (
              <RevealItem key={stat.label} className="text-center">
                <p className="font-display text-[clamp(2.2rem,4.5vw,3.2rem)] font-semibold leading-none text-cream-50">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-3 text-sm text-cream-200/65">{stat.label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* The people */}
      <section className="container-page py-24">
        <SectionHeading
          eyebrow="Who we are"
          title="Two people, one studio"
          description="Floral AI is family-run. There's no team of makers behind the scenes — it really is just the two of us."
          align="center"
        />

        <RevealGroup className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-2" stagger={0.12}>
          {siteConfig.team.map((person) => (
            <RevealItem
              key={person.name}
              className="group rounded-[var(--radius-card)] border border-border-soft bg-cream-100 p-8 text-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
            >
              <div className="flex justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                <Avatar
                  name={person.name}
                  image={person.image}
                  accent={person.accent}
                  size={104}
                />
              </div>

              <h3 className="mt-5 font-display text-2xl text-ink-900">{person.name}</h3>
              <p
                className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: person.accent }}
              >
                {person.role}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-500">{person.bio}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* Timeline */}
      <section className="container-page border-t border-border-soft py-24">
        <SectionHeading eyebrow="How we got here" title="A short history" align="center" />

        <div className="relative mx-auto mt-16 max-w-3xl">
          {/* Spine */}
          <div
            aria-hidden="true"
            className="absolute left-[15px] top-2 hidden h-[calc(100%-1rem)] w-px bg-border-soft sm:block"
          />

          <RevealGroup className="space-y-10" stagger={0.1}>
            {TIMELINE.map((entry) => (
              <RevealItem key={entry.year} className="relative sm:pl-14">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 hidden size-8 place-items-center rounded-full border border-border-soft bg-cream-50 sm:grid"
                >
                  <span className="size-2 rounded-full bg-rose-500" />
                </span>

                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-rose-600">
                  {entry.year}
                </p>
                <h3 className="mt-2 font-display text-2xl text-ink-900">{entry.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-500">{entry.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-border-soft bg-cream-100 py-20">
        <div className="container-page">
          <SectionHeading eyebrow="What we stand by" title="Four things we don't bend on" align="center" />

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

      <section className="container-page py-24 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.8rem,4vw,2.8rem)] font-semibold leading-tight tracking-[-0.03em] text-ink-900">
            Come and have a look at what we&rsquo;ve made
          </h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/shop" size="lg">
              Shop the collection
            </ButtonLink>
            <ButtonLink href={siteConfig.social.instagram} variant="outline" size="lg" target="_blank">
              Follow on Instagram
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
