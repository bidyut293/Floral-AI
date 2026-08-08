import type { Metadata } from "next";
import { Info } from "lucide-react";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { watchChapters, videosByChapter } from "@/lib/data/watch";
import { PageHeader } from "@/components/layout/PageHeader";
import { YouTubeLite } from "@/components/media/YouTubeLite";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = buildMetadata({
  title: "Watch — How Crochet Is Made, Packed and Delivered",
  description:
    "A curated set of videos showing how crochet flowers are made, how a small handmade business packs and ships orders, and short beginner tutorials if you'd like to try it yourself.",
  path: "/watch",
  keywords: [
    "crochet video tutorial",
    "how crochet flowers are made",
    "small business packing orders",
    "learn crochet beginner",
  ],
});

export default function WatchPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Watch", path: "/watch" }])} />

      <PageHeader
        eyebrow="Watch & learn"
        title="From a ball of yarn to a parcel at your door"
        description="Our own films are still being shot. In the meantime, here's a set of videos from other makers that show the craft properly — how a rose is built, how orders get packed, and how to make one yourself."
        crumbs={[{ name: "Watch", href: "/watch" }]}
      />

      {/* Attribution notice — stated up front, not buried */}
      <section className="container-page pb-10">
        <Reveal>
          <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-marigold-300/60 bg-marigold-300/12 p-5">
            <Info className="mt-0.5 size-4 shrink-0 text-marigold-500" aria-hidden="true" />
            <p className="text-[13px] leading-relaxed text-ink-600">
              <strong className="font-semibold text-ink-800">These aren&rsquo;t our videos.</strong>{" "}
              They&rsquo;re made by other crochet artists on YouTube and are shown here with a link
              back to each channel, because they explain the craft better than a paragraph could.
              Our own studio films are on the way — you can see the six steps we follow on{" "}
              <a href="/how-we-make" className="link-underline text-rose-600">
                How We Make It
              </a>
              .
            </p>
          </div>
        </Reveal>
      </section>

      {watchChapters.map((chapter, chapterIndex) => {
        const videos = videosByChapter(chapter.id);
        if (videos.length === 0) return null;

        return (
          <section
            key={chapter.id}
            className={chapterIndex % 2 === 1 ? "border-y border-border-soft bg-cream-100 py-20" : "py-20"}
          >
            <div className="container-page">
              <SectionHeading
                eyebrow={`Part ${chapterIndex + 1}`}
                title={chapter.label}
                description={chapter.description}
                as="h2"
              />

              <RevealGroup
                className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
                stagger={0.08}
              >
                {videos.map((video) => (
                  <RevealItem key={video.id} className="h-full">
                    <YouTubeLite video={video} />
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </section>
        );
      })}

      <section className="container-page py-20 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-2xl font-display text-[clamp(1.8rem,4vw,2.8rem)] font-semibold leading-tight tracking-[-0.03em] text-ink-900">
            Fancy learning it properly?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-ink-500">
            We run small workshops, online and in person. No experience needed — we&rsquo;ll even
            send you the hook.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/join" size="lg">
              Learn with us
            </ButtonLink>
            <ButtonLink href="/shop" variant="outline" size="lg">
              Or just browse the shop
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
