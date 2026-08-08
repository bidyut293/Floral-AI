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

  /**
   * The people behind the studio.
   *
   * `image` stays null until real photography exists — <Avatar> falls back to
   * a monogram. Drop files into `public/team/` and set the path here to switch
   * a person over; nothing else needs changing.
   */
  team: [
    {
      name: "Pratima Samanta",
      role: "Founder & Maker",
      bio: "Pratima makes every piece that leaves the studio. Self-taught, and still working the same way she did on the first bouquet — one hook, one stitch at a time.",
      image: null as string | null,
      accent: "#c92a43",
    },
    {
      name: "Bidyut Samanta",
      role: "Co-founder",
      bio: "Bidyut looks after everything that isn't yarn — the shop, wholesale accounts, orders and getting parcels out of the door on time.",
      image: null as string | null,
      accent: "#4e7540",
    },
  ],

  /** Order values below this add a flat shipping fee. */
  freeShippingThreshold: 1499,
  flatShippingFee: 79,
  /** Minimum order value for wholesale enquiries, in currency units. */
  wholesaleMinOrder: 10000,
} as const;

export type SiteConfig = typeof siteConfig;

/**
 * Primary navigation. Capped at six — past that the bar stops being scannable
 * and starts being a list. Story, contact and help pages live in the footer
 * and the shop mega-menu instead.
 */
export const navLinks = [
  { href: "/shop", label: "Shop", badge: null },
  { href: "/try-on", label: "Try On", badge: "New" },
  { href: "/how-we-make", label: "How We Make", badge: null },
  { href: "/watch", label: "Watch", badge: null },
  { href: "/wholesale", label: "Wholesale", badge: null },
  { href: "/join", label: "Join Us", badge: null },
] as const;
