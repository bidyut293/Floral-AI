import Link from "next/link";
import { Mail } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site";
import { categories } from "@/lib/data/categories";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { Marquee } from "@/components/motion/Marquee";

const columns = [
  {
    heading: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      ...categories.slice(0, 4).map((category) => ({
        href: `/shop/${category.slug}`,
        label: category.name,
      })),
    ],
  },
  {
    heading: "Explore",
    links: [
      { href: "/try-on", label: "Virtual try-on" },
      { href: "/watch", label: "Watch & learn" },
      { href: "/how-we-make", label: "How we make it" },
      { href: "/join", label: "Work with us" },
      { href: "/join?track=learn", label: "Crochet workshops" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about", label: "Our story" },
      { href: "/wholesale", label: "Wholesale & bulk" },
      { href: "/contact", label: "Contact us" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    heading: "Help",
    links: [
      { href: "/shipping-returns", label: "Shipping & returns" },
      { href: "/account/orders", label: "Track your order" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-32 overflow-hidden bg-ink-800 text-cream-200">
      {/* Ticker */}
      <div className="border-b border-cream-200/10 py-5">
        <Marquee speed={45}>
          {["Handmade to order", "Made in India", "Free shipping over ₹1,499", "Wholesale welcome", "Gift wrapped"].map(
            (phrase) => (
              <span key={phrase} className="flex items-center">
                <span className="px-8 font-display text-2xl text-cream-200/60 md:text-3xl">
                  {phrase}
                </span>
                <span className="text-rose-400" aria-hidden="true">
                  ✿
                </span>
              </span>
            ),
          )}
        </Marquee>
      </div>

      <div className="container-page py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="[&_span]:text-cream-100">
              <Logo />
            </div>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-200/70">
              {siteConfig.tagline} Crochet flowers, bouquets, keychains and home textiles — every
              piece worked by hand, one stitch at a time.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Floral AI on Instagram (${siteConfig.social.instagramHandle})`}
                className="group grid size-11 place-items-center rounded-full border border-cream-200/20 transition-all duration-500 hover:border-rose-400 hover:bg-rose-400/10"
              >
                <InstagramIcon className="size-[18px] transition-transform duration-500 group-hover:scale-110" />
              </a>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                aria-label={`Email us at ${siteConfig.contact.email}`}
                className="group grid size-11 place-items-center rounded-full border border-cream-200/20 transition-all duration-500 hover:border-rose-400 hover:bg-rose-400/10"
              >
                <Mail className="size-[18px] transition-transform duration-500 group-hover:scale-110" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 max-w-sm">
              <p className="text-[11px] uppercase tracking-[0.2em] text-cream-200/50">
                New pieces, first
              </p>
              <p className="mt-2 text-sm text-cream-200/70">
                Occasional emails when a new batch is ready. No spam.
              </p>
              <NewsletterForm className="mt-4" />
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => (
              <nav key={column.heading} aria-labelledby={`footer-${column.heading}`}>
                <h2
                  id={`footer-${column.heading}`}
                  className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-cream-200/50"
                >
                  {column.heading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="link-underline text-sm text-cream-200/75 transition-colors duration-300 hover:text-cream-50"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream-200/10 pt-7 text-xs text-cream-200/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.legalName}. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-1.5">
            Made by hand by{" "}
            <Link href="/about" className="link-underline text-cream-200/75">
              {siteConfig.team.map((person) => person.name.split(" ")[0]).join(" & ")}
            </Link>
            <span className="text-rose-400" aria-hidden="true">
              ✿
            </span>
            in India
          </p>
        </div>
      </div>

      {/* Oversized watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden"
      >
        <p className="translate-y-[28%] text-center font-display text-[22vw] font-semibold leading-none text-cream-200/[0.04]">
          Floral AI
        </p>
      </div>
    </footer>
  );
}
