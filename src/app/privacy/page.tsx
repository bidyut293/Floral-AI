import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "What data Floral AI collects, why, and how to have it removed.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Privacy", path: "/privacy" }])} />

      <PageHeader
        eyebrow="Legal"
        title="Privacy policy"
        description="Short version: we collect what's needed to make and send you an order, and nothing else. We don't sell anything to anyone."
        crumbs={[{ name: "Privacy", href: "/privacy" }]}
      />

      <section className="container-page pb-24">
        <Reveal>
          <Prose>
            <p className="text-sm text-ink-400">Last updated: February 2026</p>

            <h2>What we collect</h2>
            <p>Only what a given interaction actually requires:</p>
            <ul>
              <li>
                <strong>Placing an order</strong> — your name, email, phone number and delivery
                address, plus what you ordered.
              </li>
              <li>
                <strong>Creating an account</strong> — your email, a securely hashed password, and
                optionally your name and phone number.
              </li>
              <li>
                <strong>Wholesale or contact enquiries</strong> — the details you type into the
                form.
              </li>
              <li>
                <strong>Newsletter</strong> — your email address, and nothing else.
              </li>
            </ul>

            <h3>Payment details</h3>
            <p>
              We never see or store card numbers, UPI IDs or bank credentials. Payments are handled
              by the payment provider; we only receive a reference and whether it succeeded.
            </p>

            <h2>Why we hold it</h2>
            <ul>
              <li>To make, package and deliver what you ordered</li>
              <li>To send order confirmations and tracking</li>
              <li>To answer your questions and quote wholesale enquiries</li>
              <li>To meet tax and accounting obligations</li>
              <li>To send you the newsletter, if — and only if — you asked for it</li>
            </ul>

            <h2>Who else sees it</h2>
            <p>
              Only the services required to run the shop: our hosting and database provider
              (Supabase), our payment provider, and the courier who delivers your parcel. Each gets
              the minimum needed to do its job.
            </p>
            <p>
              We do not sell, rent or trade personal data. We don&rsquo;t run advertising trackers
              or third-party analytics pixels on this site.
            </p>

            <h2>Cookies</h2>
            <p>
              We use two kinds, both essential: a session cookie that keeps you signed in, and
              browser local storage that remembers your shopping bag between visits. There are no
              advertising or cross-site tracking cookies.
            </p>

            <h2>How long we keep it</h2>
            <ul>
              <li>Order records — 7 years, as tax law requires</li>
              <li>Account data — until you ask us to delete it</li>
              <li>Enquiries and messages — 2 years</li>
              <li>Newsletter subscription — until you unsubscribe</li>
            </ul>

            <h2>Your rights</h2>
            <p>You can ask us at any time to:</p>
            <ul>
              <li>Send you a copy of everything we hold about you</li>
              <li>Correct anything that&rsquo;s wrong</li>
              <li>Delete your account and personal data</li>
              <li>Stop sending you marketing email</li>
            </ul>
            <p>
              Email <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>{" "}
              and we&rsquo;ll action it within 30 days. Note that completed order records have to
              stay for the statutory retention period even after an account is closed.
            </p>

            <h2>Security</h2>
            <p>
              Traffic is encrypted in transit. Database access is restricted by row-level security
              policies, so one customer&rsquo;s records aren&rsquo;t reachable by another. Passwords
              are hashed and never stored in a readable form.
            </p>

            <h2>Children</h2>
            <p>
              This shop isn&rsquo;t aimed at under-16s and we don&rsquo;t knowingly collect their
              data. If you believe a child has given us information, contact us and we&rsquo;ll
              remove it.
            </p>

            <h2>Changes</h2>
            <p>
              If this policy changes materially we&rsquo;ll update the date above and, for anything
              significant, tell account holders by email.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about any of this? Email{" "}
              <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a> or use
              the <Link href="/contact">contact form</Link>.
            </p>
          </Prose>
        </Reveal>
      </section>
    </>
  );
}
