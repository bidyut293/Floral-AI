import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";

export const metadata: Metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description:
    "Answers about lead times, custom colours, shipping, care, returns and wholesale ordering at Floral AI.",
  path: "/faq",
});

const GROUPS = [
  {
    heading: "Ordering",
    items: [
      {
        question: "How long until my order ships?",
        answer:
          "It depends on the piece. Keychains and single stems go out in 2–4 working days; bouquets take 5–10; a full scarf or a large table mat can take up to two weeks. The exact range is listed on every product page, and we quote the slowest item in your basket at checkout.",
      },
      {
        question: "Can I choose a colour that isn't listed?",
        answer:
          "Usually yes. Send us a message or an Instagram DM with what you have in mind before ordering and we'll tell you whether we can source the yarn. There's no extra charge for a standard colour swap.",
      },
      {
        question: "Do you take custom orders?",
        answer:
          "We do — wedding bouquets, corporate gifts, a specific flower we don't already make. Get in touch with as much detail as you can and we'll come back with a price and a timeline.",
      },
      {
        question: "Can I change or cancel my order?",
        answer:
          "If we haven't started making it, absolutely — email us as soon as you can. Once a piece is on the hook we can't unpick it, so changes after that aren't possible.",
      },
    ],
  },
  {
    heading: "Shipping",
    items: [
      {
        question: "What does shipping cost?",
        answer: `Free on orders over ${formatPrice(siteConfig.freeShippingThreshold)}. Below that it's a flat ${formatPrice(siteConfig.flatShippingFee)} anywhere in India.`,
      },
      {
        question: "Do you ship internationally?",
        answer:
          "Yes, on request. Message us with your country and roughly what you'd like, and we'll quote freight before you order. Duties and import taxes are the recipient's responsibility.",
      },
      {
        question: "Will I get tracking?",
        answer:
          "You'll get a tracking link by email as soon as the parcel is handed to the courier.",
      },
    ],
  },
  {
    heading: "Care & returns",
    items: [
      {
        question: "How do I clean a crochet flower?",
        answer:
          "Spot clean with cool water and a drop of mild detergent, then reshape while damp and dry flat away from direct sun. Never wring it. Cotton pieces like table mats and coasters can go in the machine inside a mesh bag.",
      },
      {
        question: "Will the colours fade?",
        answer:
          "We use colourfast yarn, so with normal indoor use they hold up for years. Direct, all-day sunlight will eventually fade anything — keep bouquets off a south-facing windowsill and they'll be fine.",
      },
      {
        question: "What's your returns policy?",
        answer:
          "Because everything is made to order we can't accept returns on custom colours or personalised pieces. If something arrives damaged, or isn't what you ordered, tell us within 7 days with a photo and we'll remake it or refund you — no argument.",
      },
    ],
  },
  {
    heading: "Wholesale",
    items: [
      {
        question: "What's the minimum for wholesale pricing?",
        answer:
          "Ten units. Pricing improves in tiers from there, up to 40% below retail at 500+. Full details are on the wholesale page.",
      },
      {
        question: "Can I get samples before committing?",
        answer:
          "Yes — we'll send samples at retail price and credit that against your first bulk order.",
      },
    ],
  },
];

const ALL_FAQS = GROUPS.flatMap((group) => group.items);

export default function FaqPage() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: "FAQ", path: "/faq" }]), faqSchema(ALL_FAQS)]} />

      <PageHeader
        eyebrow="Help"
        title="Frequently asked questions"
        description="The things people ask us most. If your question isn't here, email us — we answer everything ourselves."
        crumbs={[{ name: "FAQ", href: "/faq" }]}
      />

      <section className="container-page pb-24">
        <div className="mx-auto max-w-3xl space-y-14">
          {GROUPS.map((group) => (
            <div key={group.heading}>
              <h2 className="font-display text-2xl text-ink-900">{group.heading}</h2>

              <RevealGroup className="mt-5 divide-y divide-border-soft border-y border-border-soft">
                {group.items.map((item) => (
                  <RevealItem key={item.question} className="py-6">
                    <h3 className="font-display text-lg text-ink-800">{item.question}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.answer}</p>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          ))}

          <div className="rounded-[var(--radius-card)] bg-cream-100 p-8 text-center">
            <h2 className="font-display text-2xl text-ink-800">Still stuck?</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">
              Send us a message and we&rsquo;ll get back to you within a day or two.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-block rounded-full bg-rose-500 px-6 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-rose-600"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
