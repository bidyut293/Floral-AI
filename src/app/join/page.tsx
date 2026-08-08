import type { Metadata } from "next";
import { Heart, Home, Sprout, Users } from "lucide-react";
import { buildMetadata, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { JoinTabs } from "@/components/join/JoinTabs";
import { JsonLd } from "@/components/seo/JsonLd";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = buildMetadata({
  title: "Join Us — Work With Us or Learn Crochet",
  description:
    "Make crochet from home as a freelance maker, help run our workshops, or learn crochet with us from scratch. Small online and in-person workshops from ₹799.",
  path: "/join",
  keywords: [
    "crochet jobs India",
    "work from home crochet",
    "learn crochet online India",
    "crochet workshop beginner",
    "crochet classes",
  ],
});

const PERKS = [
  { icon: Home, title: "Work from home", body: "Makers work at their own pace, wherever they are." },
  { icon: Users, title: "Small groups", body: "Workshops cap at eight so nobody gets left behind." },
  { icon: Sprout, title: "No experience needed", body: "Half the people who join us have never held a hook." },
  { icon: Heart, title: "Paid fairly", body: "Per-piece rates published up front. No unpaid trials, ever." },
];

const FAQS = [
  {
    question: "Do I need experience to work with you?",
    answer:
      "For maker roles, yes — you should be confident with basic stitches and able to keep even tension across a batch. For packing and content roles, no crochet experience is needed at all.",
  },
  {
    question: "Do I need to live near you?",
    answer:
      "Only for the packing role and the in-person studio day. Making, workshop assisting and content work are all remote, anywhere in India.",
  },
  {
    question: "How much can I earn as a maker?",
    answer:
      "Between ₹80 and ₹450 per piece depending on complexity. A confident maker doing keychains typically completes 8–12 a day. We agree the batch and the rate before you start.",
  },
  {
    question: "Are the workshops really for complete beginners?",
    answer:
      "Yes. 'Your First Crochet Flower' assumes you have never held a hook — we post you the hook, the yarn and the needle, and you leave the session with a finished rose.",
  },
  {
    question: "What if I can't make a live session?",
    answer:
      "Every live workshop is recorded and the recording is yours to keep. If you miss one entirely, we'll move you to the next date at no charge.",
  },
  {
    question: "Do I have to buy materials?",
    answer:
      "No — a materials kit is included in every workshop price and posted to you before the first session.",
  },
];

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track } = await searchParams;
  const initialTrack = track === "learn" ? "learn" : "work";

  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: "Join Us", path: "/join" }]), faqSchema(FAQS)]} />

      <PageHeader
        eyebrow="Join us"
        title="Make with us, or learn from us"
        description="We're two people and a lot of orders. If you can crochet, we'd like to pay you to make. If you'd rather learn, we teach in small groups and post you everything you need."
        crumbs={[{ name: "Join Us", href: "/join" }]}
      />

      <section className="container-page pb-12">
        <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
          {PERKS.map((perk) => (
            <RevealItem key={perk.title} className="rounded-2xl bg-cream-100 p-5">
              <perk.icon className="size-5 text-rose-500" aria-hidden="true" />
              <p className="mt-3 font-display text-lg text-ink-800">{perk.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-500">{perk.body}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="container-page pb-24">
        <JoinTabs initialTrack={initialTrack} />
      </section>

      <section className="border-t border-border-soft bg-cream-100 py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Questions" title="Before you apply" align="center" />

          <RevealGroup className="mx-auto mt-12 max-w-3xl divide-y divide-border-soft border-y border-border-soft">
            {FAQS.map((faq) => (
              <RevealItem key={faq.question} className="py-6">
                <h3 className="font-display text-lg text-ink-800">{faq.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{faq.answer}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>
    </>
  );
}
