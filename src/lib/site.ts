/**
 * Single source of truth for brand/contact details.
 * Anything user-facing (SEO, footer, structured data, emails) reads from here.
 */

export const siteConfig = {
  name: "Floral AI",
  legalName: "Floral AI Handmade Crafts",
  tagline: "Handmade crochet, stitched slowly.",
  description:
    "Floral AI makes handmade crochet flowers, bouquets, keychains, hair accessories and home textiles. Shop retail online or enquire about wholesale and bulk orders.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
  currency: "INR",
  currencySymbol: "₹",

  contact: {
    email: "ikkabs293@gmail.com",
    // Displayed on the contact page; update when a business line is live.
    phone: null as string | null,
    address: {
      country: "India",
      countryCode: "IN",
    },
  },

  social: {
    instagram: "https://www.instagram.com/floral.ai_ps/",
    instagramHandle: "@floral.ai_ps",
  },

  /** Order values below this add a flat shipping fee. */
  freeShippingThreshold: 1499,
  flatShippingFee: 79,
  /** Minimum order value for wholesale enquiries, in currency units. */
  wholesaleMinOrder: 10000,
} as const;

export type SiteConfig = typeof siteConfig;

export const navLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/how-we-make", label: "How We Make" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
] as const;
