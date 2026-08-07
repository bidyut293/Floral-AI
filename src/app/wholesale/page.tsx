import type { Metadata } from "next";
import { BadgeIndianRupee, Boxes, Palette, Truck } from "lucide-react";
import { buildMetadata, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { formatPrice } from "@/lib/utils";
import { products } from "@/lib/data/products";
import { PageHeader } from "@/components/layout/PageHeader";
import { WholesaleForm } from "@/components/forms/WholesaleForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AnimatedCounter } from "@/components/motion/AnimatedCounter";

export const metadata: Metadata = buildMetadata({
  title: "Wholesale & Bulk Orders",
  description:
    "Wholesale crochet flowers, bouquets and keychains from 10 units. Tiered pricing up to 40% below retail for boutiques, event planners and corporate gifting across India.",
  path: "/wholesale",
  keywords: [
    "wholesale crochet flowers",
    "bulk crochet keychains",
    "crochet supplier India",
    "corporate gifting crochet",
    "handmade wholesale India",
  ],
});

const TIERS = [
  { range: "10 – 49 units", discount: "15% off", note: "Perfect for a first stock order or a small event." },
  { range: "50 – 199 units", discount: "28% off", note: "Our most common tier. Custom colours included." },
  { range: "200 – 499 units", discount: "35% off", note: "Branded tags and packaging available." },
  { range: "500+ units", discount: "40% off", note: "Dedicated production slot and a named contact." },
];

const PERKS = [
  { icon: BadgeIndianRupee, title: "Tiered pricing", body: "The rate improves as the order grows — no negotiation needed." },
  { icon: Palette, title: "Custom colours", body: "Matched to your brand palette or an event's scheme." },
  { icon: Boxes, title: "Low minimums", body: "Start at 10 units. No pallets, no year-long commitments." },
  { icon: Truck, title: "Shipping sorted", body: "Pan-India dispatch, with international freight on request." },
];

const FAQS = [
  {
    question: "What's the minimum order for wholesale pricing?",
    answer:
      "Ten units of a single product. Mixed orders qualify too, as long as the total is at least ten pieces.",
  },
  {
    question: "How long do bulk orders take?",
    answer:
      "Typically two to four weeks depending on quantity and complexity. Keychains and single stems move fastest; bouquets and table mats take longest. We confirm an exact date before you commit.",
  },
  {
    question: "Can I get samples first?",
    answer:
      "Yes. We'll send samples at retail price, and credit that amount against your first bulk order.",
  },
  {
    question: "Can you match our brand colours?",
    answer:
      "Usually. Send us a hex code or a Pantone reference and we'll source the closest yarn and photograph it for approval before production starts.",
  },
  {
    question: "Do you add custom branding?",
    answer:
      "We can attach printed tags, custom care cards or branded boxes from 200 units upwards.",
  },
  {
    question: "How do payments work?",
    answer:
      "Fifty percent up front to reserve the production slot, and the balance before dispatch. We'll invoice with GST.",
  },
];

export default function WholesalePage() {
  // Cheapest wholesale unit price across the catalogue, for the "from" figure.
  const cheapest = Math.min(...products.map((product) => product.wholesale.unitPrice));

  return (
    <>
      <JsonLd
        data={[breadcrumbSchema([{ name: "Wholesale", path: "/wholesale" }]), faqSchema(FAQS)]}
      />

      <PageHeader
        eyebrow="Wholesale & bulk"
        title="Handmade at scale, without losing the handmade part"
        description="We supply boutiques, wedding and event planners, cafés and corporate gifting teams across India. Same hands, same materials — just more of them, at a better rate."
        crumbs={[{ name: "Wholesale", href: "/wholesale" }]}
      />

      {/* Headline numbers */}
      <section className="container-page">
        <RevealGroup className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-border-soft sm:grid-cols-3">
          {[
            { value: 10, suffix: "", label: "Minimum units" },
            { value: 40, suffix: "%", label: "Maximum discount" },
            { value: 48, suffix: "h", label: "Quote turnaround" },
          ].map((stat) => (
            <RevealItem key={stat.label} className="bg-cream-100 p-7 text-center">
              <p className="font-display text-4xl font-semibold text-ink-900">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1.5 text-sm text-ink-500">{stat.label}</p>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.2}>
          <p className="mt-4 text-center text-sm text-ink-400">
            Wholesale unit prices start from {formatPrice(cheapest)}.
          </p>
        </Reveal>
      </section>

      {/* Tiers */}
      <section className="container-page py-20">
        <SectionHeading
          eyebrow="Pricing"
          title="The more you order, the better the rate"
          description="Published up front, so you can budget before you talk to us."
        />

        <RevealGroup className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
          {TIERS.map((tier, index) => (
            <RevealItem
              key={tier.range}
              className={`rounded-[var(--radius-card)] border p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] ${
                index === 1
                  ? "border-rose-300 bg-rose-50/50"
                  : "border-border-soft bg-cream-100"
              }`}
            >
              {index === 1 && (
                <span className="mb-3 inline-block rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                  Most popular
                </span>
              )}
              <p className="text-sm text-ink-500">{tier.range}</p>
              <p className="mt-2 font-display text-3xl font-semibold text-ink-900">
                {tier.discount}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-500">{tier.note}</p>
            </RevealItem>
          ))}
        </RevealGroup>

        <RevealGroup className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((perk) => (
            <RevealItem key={perk.title} className="rounded-2xl bg-cream-100 p-5">
              <perk.icon className="size-5 text-rose-500" aria-hidden="true" />
              <p className="mt-3 font-display text-lg text-ink-800">{perk.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-500">{perk.body}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* Form */}
      <section id="enquiry" className="scroll-mt-24 border-y border-border-soft bg-cream-100 py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading
              eyebrow="Get a quote"
              title="Tell us what you need"
              description="The more detail you give us, the more accurate the quote. Nothing here commits you to anything."
            />
          </div>

          <Reveal delay={0.15}>
            <div className="rounded-[var(--radius-card)] bg-cream-50 p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <WholesaleForm />
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-20">
        <SectionHeading eyebrow="Questions" title="Things people ask before ordering" align="center" />

        <RevealGroup className="mx-auto mt-12 max-w-3xl divide-y divide-border-soft border-y border-border-soft">
          {FAQS.map((faq) => (
            <RevealItem key={faq.question} className="py-6">
              <h3 className="font-display text-lg text-ink-800">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{faq.answer}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>
    </>
  );
}
