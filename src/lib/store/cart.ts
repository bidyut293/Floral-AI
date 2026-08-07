"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getProduct } from "@/lib/data/products";
import type { CartLine } from "@/lib/pricing";

// The cart maths lives in @/lib/pricing so the server-side checkout action can
// apply the identical rules; re-exported here so components have one import.
export { cartSubtotal, cartCount, shippingFeeFor, cartTotals } from "@/lib/pricing";
export type { CartLine } from "@/lib/pricing";

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  /** Guards UI that must not render until the persisted cart has loaded. */
  hasHydrated: boolean;

  addItem: (line: Omit<CartLine, "key" | "quantity">, quantity?: number) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  increment: (key: string) => void;
  decrement: (key: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const MAX_QTY_PER_LINE = 99;

function lineKey(slug: string, variantId: string | null) {
  return `${slug}::${variantId ?? "default"}`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      hasHydrated: false,

      addItem: (line, quantity = 1) =>
        set((state) => {
          const key = lineKey(line.slug, line.variantId);
          const existing = state.lines.find((item) => item.key === key);

          if (existing) {
            return {
              lines: state.lines.map((item) =>
                item.key === key
                  ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QTY_PER_LINE) }
                  : item,
              ),
            };
          }

          return {
            lines: [
              ...state.lines,
              { ...line, key, quantity: Math.min(quantity, MAX_QTY_PER_LINE) },
            ],
          };
        }),

      removeItem: (key) =>
        set((state) => ({ lines: state.lines.filter((item) => item.key !== key) })),

      setQuantity: (key, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { lines: state.lines.filter((item) => item.key !== key) };
          }
          return {
            lines: state.lines.map((item) =>
              item.key === key
                ? { ...item, quantity: Math.min(quantity, MAX_QTY_PER_LINE) }
                : item,
            ),
          };
        }),

      increment: (key) =>
        set((state) => ({
          lines: state.lines.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QTY_PER_LINE) }
              : item,
          ),
        })),

      decrement: (key) =>
        set((state) => ({
          lines: state.lines
            .map((item) => (item.key === key ? { ...item, quantity: item.quantity - 1 } : item))
            .filter((item) => item.quantity > 0),
        })),

      clear: () => set({ lines: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    {
      name: "floral-ai-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // `isOpen` is ephemeral UI state — persisting it would pop the drawer
      // open on every fresh page load.
      partialize: (state) => ({ lines: state.lines }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        // Drop lines for products that no longer exist, and re-price the rest
        // against the live catalogue so a stale localStorage cart can't lock
        // in an old price. The server re-validates this again at checkout.
        state.lines = state.lines.flatMap((line) => {
          const product = getProduct(line.slug);
          if (!product || !product.inStock) return [];

          const variant = line.variantId
            ? product.variants.find((option) => option.id === line.variantId)
            : null;

          const currentPrice = product.price + (variant?.priceDelta ?? 0);
          return [{ ...line, price: currentPrice, name: product.name }];
        });

        state.hasHydrated = true;
      },
    },
  ),
);

