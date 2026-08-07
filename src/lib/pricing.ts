import { siteConfig } from "@/lib/site";

/**
 * Pure cart maths, shared by the client store and the server-side order action.
 *
 * This file deliberately has no "use client" directive. The checkout action
 * re-prices every basket on the server, and a client-only module can't be
 * called from there — keeping these functions environment-agnostic is what
 * lets both sides apply exactly the same rules.
 */

export interface CartLine {
  /** `${slug}::${variantId}` — the identity of a cart row. */
  key: string;
  slug: string;
  name: string;
  variantId: string | null;
  variantLabel: string | null;
  /** Unit price captured at add-to-cart time. */
  price: number;
  quantity: number;
  image: string | null;
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.price * line.quantity, 0);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function shippingFeeFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= siteConfig.freeShippingThreshold ? 0 : siteConfig.flatShippingFee;
}

export function cartTotals(lines: CartLine[]) {
  const subtotal = cartSubtotal(lines);
  const shipping = shippingFeeFor(subtotal);

  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    count: cartCount(lines),
    amountToFreeShipping: Math.max(0, siteConfig.freeShippingThreshold - subtotal),
  };
}
