import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { InstagramIcon } from "@/components/ui/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description: `Get in touch with Floral AI about custom orders, wholesale or anything else. Email ${siteConfig.contact.email} or message us on Instagram.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Contact", path: "/contact" }])} />

      <PageHeader
        eyebrow="Say hello"
        title="Questions, custom orders, or just curious"
        description="We read everything ourselves and usually reply within a day or two. If it's about a bulk order, the wholesale form will get you a quote faster."
        crumbs={[{ name: "Contact", href: "/contact" }]}
      />

      <section className="container-page grid gap-12 pb-24 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <RevealGroup className="space-y-3" stagger={0.09}>
            <RevealItem>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="group flex items-start gap-4 rounded-[var(--radius-card)] border border-border-soft p-5 transition-all duration-500 hover:border-rose-300 hover:bg-rose-50/40"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-500 transition-colors duration-500 group-hover:bg-rose-500 group-hover:text-cream-50">
                  <Mail className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink-800">Email us</span>
                  <span className="mt-0.5 block break-all text-sm text-ink-500">
                    {siteConfig.contact.email}
                  </span>
                </span>
              </a>
            </RevealItem>

            <RevealItem>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-4 rounded-[var(--radius-card)] border border-border-soft p-5 transition-all duration-500 hover:border-rose-300 hover:bg-rose-50/40"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-500 transition-colors duration-500 group-hover:bg-rose-500 group-hover:text-cream-50">
                  <InstagramIcon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink-800">Instagram</span>
                  <span className="mt-0.5 block text-sm text-ink-500">
                    {siteConfig.social.instagramHandle}
                  </span>
                  <span className="mt-1 block text-xs text-ink-400">
                    Fastest for quick questions — DMs are usually answered same day.
                  </span>
                </span>
              </a>
            </RevealItem>

            <RevealItem>
              <div className="flex items-start gap-4 rounded-[var(--radius-card)] border border-border-soft p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream-200 text-clay-500">
                  <Clock className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-ink-800">Response time</span>
                  <span className="mt-0.5 block text-sm text-ink-500">
                    1–2 working days for email, 48 hours for wholesale quotes.
                  </span>
                </span>
              </div>
            </RevealItem>

            <RevealItem>
              <div className="flex items-start gap-4 rounded-[var(--radius-card)] border border-border-soft p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream-200 text-clay-500">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-ink-800">Where we are</span>
                  <span className="mt-0.5 block text-sm text-ink-500">
                    Made and shipped from {siteConfig.contact.address.country}. We ship worldwide on
                    request.
                  </span>
                </span>
              </div>
            </RevealItem>
          </RevealGroup>
        </div>

        <Reveal delay={0.15}>
          <div className="rounded-[var(--radius-card)] bg-cream-100 p-6 sm:p-8">
            <h2 className="font-display text-2xl text-ink-800">Send us a message</h2>
            <p className="mt-1.5 text-sm text-ink-500">
              Fill this in and it lands straight in our inbox.
            </p>
            <div className="mt-7">
              <ContactForm />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
