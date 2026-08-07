"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { cartTotals, useCartStore } from "@/lib/store/cart";
import { getProduct } from "@/lib/data/products";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { ProductImage } from "@/components/art/ProductImage";
import { ButtonLink } from "@/components/ui/Button";
import { CartSkeleton } from "./CartSkeleton";

export function CartView() {
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const lines = useCartStore((state) => state.lines);
  const increment = useCartStore((state) => state.increment);
  const decrement = useCartStore((state) => state.decrement);
  const removeItem = useCartStore((state) => state.removeItem);
  const clear = useCartStore((state) => state.clear);

  // The cart lives in localStorage, so the server can't know its contents.
  // Render a skeleton until it's read rather than flashing "empty".
  if (!hasHydrated) return <CartSkeleton />;

  const totals = cartTotals(lines);

  if (lines.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[var(--radius-card)] border border-dashed border-border-soft py-24 text-center"
      >
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-cream-200">
          <ShoppingBag className="size-8 text-clay-400" aria-hidden="true" />
        </div>
        <h2 className="mt-6 font-display text-2xl text-ink-800">Your bag is empty</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">
          Nothing in here yet. Everything we make is worked by hand — have a look around.
        </p>
        <ButtonLink href="/shop" size="lg" className="mt-7">
          Browse the shop
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </motion.div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        <div className="flex items-center justify-between pb-4">
          <p className="text-sm text-ink-500">
            {totals.count} {totals.count === 1 ? "item" : "items"}
          </p>
          <button
            type="button"
            onClick={clear}
            className="text-xs font-medium text-ink-400 transition-colors hover:text-rose-600"
          >
            Clear bag
          </button>
        </div>

        <ul className="divide-y divide-border-soft border-y border-border-soft">
          <AnimatePresence initial={false}>
            {lines.map((line) => {
              const product = getProduct(line.slug);
              return (
                <motion.li
                  key={line.key}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex gap-4 py-6 sm:gap-6">
                    <Link
                      href={`/product/${line.slug}`}
                      className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-cream-200 sm:size-32"
                    >
                      {product && <ProductImage product={product} sizes="128px" alt={line.name} />}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${line.slug}`}
                            className="font-display text-lg leading-snug text-ink-800 transition-colors hover:text-rose-600"
                          >
                            {line.name}
                          </Link>
                          {line.variantLabel && (
                            <p className="mt-0.5 text-xs text-ink-400">{line.variantLabel}</p>
                          )}
                          {product && (
                            <p className="mt-1 text-xs text-ink-400">
                              Dispatches in {product.leadTimeDays[0]}–{product.leadTimeDays[1]} days
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(line.key)}
                          aria-label={`Remove ${line.name}`}
                          className="grid size-9 shrink-0 place-items-center rounded-full text-ink-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                        <div className="flex items-center gap-1 rounded-full border border-border-soft p-0.5">
                          <button
                            type="button"
                            onClick={() => decrement(line.key)}
                            aria-label={`Decrease quantity of ${line.name}`}
                            className="grid size-8 place-items-center rounded-full text-ink-500 transition-colors hover:bg-cream-200"
                          >
                            <Minus className="size-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-sm tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => increment(line.key)}
                            aria-label={`Increase quantity of ${line.name}`}
                            className="grid size-8 place-items-center rounded-full text-ink-500 transition-colors hover:bg-cream-200"
                          >
                            <Plus className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="font-display text-lg text-ink-900 tabular-nums">
                          {formatPrice(line.price * line.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        <Link
          href="/shop"
          className="link-underline mt-6 inline-block text-sm font-medium text-ink-600"
        >
          ← Continue shopping
        </Link>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[var(--radius-card)] bg-cream-100 p-6">
          <h2 className="font-display text-xl text-ink-800">Order summary</h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-ink-600">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-ink-600">
              <dt>Shipping</dt>
              <dd className="tabular-nums">
                {totals.shipping === 0 ? (
                  <span className="font-medium text-leaf-500">Free</span>
                ) : (
                  formatPrice(totals.shipping)
                )}
              </dd>
            </div>

            {totals.amountToFreeShipping > 0 && (
              <p className="rounded-lg bg-cream-200/70 px-3 py-2.5 text-xs text-ink-600">
                Add {formatPrice(totals.amountToFreeShipping)} more for free shipping.
              </p>
            )}

            <div className="flex justify-between border-t border-border-soft pt-3 font-display text-xl text-ink-900">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
            </div>
          </dl>

          <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
            Proceed to checkout
            <ArrowRight
              className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-1"
              aria-hidden="true"
            />
          </ButtonLink>

          <p className="mt-4 text-center text-xs leading-relaxed text-ink-400">
            Free shipping over {formatPrice(siteConfig.freeShippingThreshold)}. Gift wrapping
            included on every order.
          </p>
        </div>
      </aside>
    </div>
  );
}
