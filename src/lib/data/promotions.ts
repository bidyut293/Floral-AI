export interface Promotion {
  id: string;
  /** Short line shown in the rotating announcement bar. */
  message: string;
  /** Coupon code, when the promotion has one. */
  code?: string;
  /** Where the bar links to. */
  href: string;
  /** Optional expiry — expired promotions are filtered out automatically. */
  expiresAt?: string;
  emphasis?: "sale" | "shipping" | "info";
}

export interface Coupon {
  code: string;
  label: string;
  description: string;
  /** Percentage off, or a flat amount when `type` is "flat". */
  value: number;
  type: "percent" | "flat" | "shipping";
  minSpend?: number;
  terms: string[];
  expiresAt?: string;
}

/**
 * Announcement bar content.
 *
 * Ordered as displayed. Anything with a past `expiresAt` is dropped by
 * `activePromotions()` rather than needing a manual edit.
 */
export const promotions: Promotion[] = [
  {
    id: "welcome-10",
    message: "First order? Take 10% off with code",
    code: "WELCOME10",
    href: "/shop",
    emphasis: "sale",
  },
  {
    id: "free-shipping",
    message: "Free shipping across India on orders over ₹1,499",
    href: "/shipping-returns",
    emphasis: "shipping",
  },
  {
    id: "try-on",
    message: "New — see any piece on yourself before you buy",
    href: "/try-on",
    emphasis: "info",
  },
  {
    id: "bulk-40",
    message: "Wholesale from 10 units, up to 40% off retail",
    href: "/wholesale",
    emphasis: "info",
  },
];

export const coupons: Coupon[] = [
  {
    code: "WELCOME10",
    label: "10% off your first order",
    description: "For anyone ordering from us for the first time.",
    value: 10,
    type: "percent",
    terms: ["One use per customer", "Cannot be combined with other codes"],
  },
  {
    code: "BLOOM15",
    label: "15% off bouquets",
    description: "Any bouquet, any colour, when you spend ₹2,000 or more.",
    value: 15,
    type: "percent",
    minSpend: 2000,
    terms: ["Bouquets category only", "Minimum spend ₹2,000"],
  },
  {
    code: "SHIPFREE",
    label: "Free shipping, any order value",
    description: "Waives the flat shipping fee on smaller orders.",
    value: 0,
    type: "shipping",
    terms: ["India only", "Applies to standard delivery"],
  },
];

/** Drops anything past its expiry date. */
export function activePromotions(now = new Date()): Promotion[] {
  return promotions.filter((promo) => {
    if (!promo.expiresAt) return true;
    const expiry = new Date(promo.expiresAt);
    return Number.isNaN(expiry.getTime()) || expiry > now;
  });
}

export const couponByCode = new Map(coupons.map((coupon) => [coupon.code, coupon]));
