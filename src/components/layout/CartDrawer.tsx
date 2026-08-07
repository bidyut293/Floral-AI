"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { cartTotals, useCartStore } from "@/lib/store/cart";
import { getProduct } from "@/lib/data/products";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { ProductImage } from "@/components/art/ProductImage";
import { ButtonLink } from "@/components/ui/Button";

export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const lines = useCartStore((state) => state.lines);
  const increment = useCartStore((state) => state.increment);
  const decrement = useCartStore((state) => state.decrement);
  const removeItem = useCartStore((state) => state.removeItem);

  const panelRef = useRef<HTMLDivElement>(null);
  const totals = cartTotals(lines);
  const freeShippingProgress = Math.min(
    100,
    (totals.subtotal / siteConfig.freeShippingThreshold) * 100,
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    // Move focus into the panel so keyboard users aren't left behind the overlay.
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeCart}
            className="absolute inset-0 bg-ink-900/45 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream-50 shadow-[var(--shadow-float)] focus:outline-none"
          >
            <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-border-soft px-6">
              <h2 className="font-display text-xl text-ink-800">
                Your bag
                {totals.count > 0 && (
                  <span className="ml-2 text-sm font-normal text-ink-400">({totals.count})</span>
                )}
              </h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="grid size-10 place-items-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-800"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="grid size-20 place-items-center rounded-full bg-cream-200"
                >
                  <ShoppingBag className="size-8 text-clay-400" aria-hidden="true" />
                </motion.div>
                <div>
                  <p className="font-display text-xl text-ink-800">Nothing in here yet</p>
                  <p className="mt-1.5 text-sm text-ink-500">
                    Every piece is made by hand, to order. Have a look around.
                  </p>
                </div>
                <ButtonLink href="/shop" onClick={closeCart} className="mt-2">
                  Browse the shop
                </ButtonLink>
              </div>
            ) : (
              <>
                {/* Free-shipping progress */}
                <div className="shrink-0 border-b border-border-soft bg-cream-100 px-6 py-4">
                  {totals.amountToFreeShipping > 0 ? (
                    <p className="text-xs text-ink-600">
                      You&rsquo;re{" "}
                      <span className="font-semibold text-rose-600">
                        {formatPrice(totals.amountToFreeShipping)}
                      </span>{" "}
                      away from free shipping
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-leaf-500">
                      Free shipping unlocked on this order
                    </p>
                  )}
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-300">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${freeShippingProgress}%` }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>

                <ul className="flex-1 divide-y divide-border-soft overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => {
                      const product = getProduct(line.slug);
                      return (
                        <motion.li
                          key={line.key}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex gap-4 py-5">
                            <Link
                              href={`/product/${line.slug}`}
                              onClick={closeCart}
                              className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-cream-100"
                            >
                              {product && (
                                <ProductImage product={product} sizes="80px" alt={line.name} />
                              )}
                            </Link>

                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/product/${line.slug}`}
                                onClick={closeCart}
                                className="line-clamp-2 text-sm font-medium text-ink-800 hover:text-rose-600"
                              >
                                {line.name}
                              </Link>
                              {line.variantLabel && (
                                <p className="mt-0.5 text-xs text-ink-400">{line.variantLabel}</p>
                              )}
                              <p className="mt-1 text-sm font-semibold text-ink-800">
                                {formatPrice(line.price)}
                              </p>

                              <div className="mt-2.5 flex items-center justify-between">
                                <div className="flex items-center gap-1 rounded-full border border-border-soft">
                                  <button
                                    type="button"
                                    onClick={() => decrement(line.key)}
                                    aria-label={`Decrease quantity of ${line.name}`}
                                    className="grid size-7 place-items-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-800"
                                  >
                                    <Minus className="size-3.5" aria-hidden="true" />
                                  </button>
                                  <span
                                    className="w-6 text-center text-sm tabular-nums"
                                    aria-live="polite"
                                    aria-label={`Quantity: ${line.quantity}`}
                                  >
                                    {line.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => increment(line.key)}
                                    aria-label={`Increase quantity of ${line.name}`}
                                    className="grid size-7 place-items-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-800"
                                  >
                                    <Plus className="size-3.5" aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeItem(line.key)}
                                  aria-label={`Remove ${line.name} from cart`}
                                  className="grid size-8 place-items-center rounded-full text-ink-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="size-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                <footer className="shrink-0 space-y-4 border-t border-border-soft bg-cream-100 px-6 py-5">
                  <dl className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-ink-600">
                      <dt>Subtotal</dt>
                      <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between text-ink-600">
                      <dt>Shipping</dt>
                      <dd className="tabular-nums">
                        {totals.shipping === 0 ? (
                          <span className="text-leaf-500">Free</span>
                        ) : (
                          formatPrice(totals.shipping)
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-border-soft pt-2 font-display text-lg text-ink-800">
                      <dt>Total</dt>
                      <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
                    </div>
                  </dl>

                  <ButtonLink href="/checkout" onClick={closeCart} size="lg" className="w-full">
                    Checkout
                  </ButtonLink>

                  <button
                    type="button"
                    onClick={closeCart}
                    className="link-underline mx-auto block text-xs text-ink-500"
                  >
                    Continue shopping
                  </button>
                </footer>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
