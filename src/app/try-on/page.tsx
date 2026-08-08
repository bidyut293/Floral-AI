import type { Metadata } from "next";
import { Camera, ScanFace, ShieldCheck, Sparkles } from "lucide-react";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { TryOnStudio } from "@/components/tryon/TryOnStudio";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

export const metadata: Metadata = buildMetadata({
  title: "Virtual Try-On — See It On You",
  description:
    "Upload a photo or use your camera and see any Floral AI piece on yourself before you buy. Hair clips, scarves, bouquets and charms, placed automatically. Everything stays on your device.",
  path: "/try-on",
  keywords: [
    "virtual try on crochet",
    "see accessories on yourself",
    "hair clip try on",
    "AR try on handmade",
  ],
});

interface PageProps {
  searchParams: Promise<{ product?: string }>;
}

const STEPS = [
  { icon: Camera, title: "Add a photo", body: "Upload one, or take a fresh shot with your camera." },
  { icon: ScanFace, title: "We find your face", body: "The piece is scaled and angled to match automatically." },
  { icon: Sparkles, title: "Adjust and save", body: "Drag, scale, rotate, then download the look or add it to your bag." },
];

export default async function TryOnPage({ searchParams }: PageProps) {
  const { product } = await searchParams;

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Virtual Try-On", path: "/try-on" }])} />

      <PageHeader
        eyebrow="Virtual try-on"
        title="See it on you, before you buy it"
        description="Handmade pieces are hard to picture from a product shot. Add a photo and we'll place the piece on you — scaled and angled to your face, adjustable by hand."
        crumbs={[{ name: "Virtual Try-On", href: "/try-on" }]}
      />

      <section className="container-page pb-8">
        <RevealGroup className="grid gap-4 sm:grid-cols-3" stagger={0.09}>
          {STEPS.map((step, index) => (
            <RevealItem
              key={step.title}
              className="flex items-start gap-3.5 rounded-2xl bg-cream-100 p-5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-500">
                <step.icon className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-medium text-ink-800">
                  {index + 1}. {step.title}
                </span>
                <span className="mt-0.5 block text-[13px] leading-relaxed text-ink-500">
                  {step.body}
                </span>
              </span>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="container-page pb-20">
        <Reveal>
          <TryOnStudio initialSlug={product} />
        </Reveal>
      </section>

      <section className="container-page pb-24">
        <Reveal>
          <div className="mx-auto max-w-3xl rounded-[var(--radius-card)] border border-leaf-200 bg-leaf-100/50 p-6 sm:p-8">
            <h2 className="flex items-center gap-2.5 font-display text-xl text-ink-800">
              <ShieldCheck className="size-5 text-leaf-500" aria-hidden="true" />
              About your photo
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-600">
              <li>
                Your photo is processed entirely in your own browser. It is never uploaded to our
                servers, never stored, and never shown to anyone.
              </li>
              <li>
                Face detection runs locally too. The first time you use it, your browser downloads a
                small detection model from Google&rsquo;s CDN — after that it works offline.
              </li>
              <li>
                If detection can&rsquo;t find a face, or you&rsquo;d rather not use it, you can
                place and resize everything by hand.
              </li>
              <li>
                Closing or refreshing the page discards the photo completely.
              </li>
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
