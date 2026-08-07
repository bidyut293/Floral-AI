"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Lock, ShoppingBag } from "lucide-react";
import { placeOrderAction } from "@/lib/actions/orders";
import { cartTotals, useCartStore } from "@/lib/store/cart";
import { getProduct } from "@/lib/data/products";
import { cn, formatPrice } from "@/lib/utils";
import { env } from "@/lib/env";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Textarea, FormError } from "@/components/ui/Field";
import { ProductImage } from "@/components/art/ProductImage";
import { CartSkeleton } from "@/components/cart/CartSkeleton";
import { PaymentMethods } from "./PaymentMethods";
import { OrderConfirmation } from "./OrderConfirmation";
import type { PaymentMethod } from "@/types/database";

const STEPS = [
  { id: 1, label: "Contact" },
  { id: 2, label: "Delivery" },
  { id: 3, label: "Payment" },
] as const;

/**
 * One step of the form.
 *
 * Every step stays mounted and is hidden with `display: none` rather than
 * being swapped out — an unmounted input contributes nothing to FormData, so
 * conditionally rendering the steps silently dropped the customer's email and
 * address on submit. Elements that aren't rendered are also barred from native
 * constraint validation, so `required` on a hidden step can't block the final
 * submit either.
 */
function Step({
  index,
  current,
  labelledBy,
  children,
}: {
  index: number;
  current: number;
  labelledBy: string;
  children: React.ReactNode;
}) {
  const active = index === current;

  return (
    <motion.section
      aria-labelledby={labelledBy}
      aria-hidden={!active}
      initial={false}
      animate={
        active
          ? { opacity: 1, x: 0, display: "block" }
          : {
              opacity: 0,
              x: index < current ? -24 : 24,
              transitionEnd: { display: "none" },
            }
      }
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.section>
  );
}

function SubmitButton({ total }: { total: number }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="lg" loading={pending} className="w-full">
      {pending ? "Placing your order…" : `Pay ${formatPrice(total)}`}
      {!pending && <Lock className="size-4" aria-hidden="true" />}
    </Button>
  );
}

export function CheckoutFlow({ defaultEmail }: { defaultEmail?: string }) {
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [state, formAction] = useActionState(placeOrderAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const lines = useCartStore((state) => state.lines);
  const clear = useCartStore((state) => state.clear);
  const totals = cartTotals(lines);

  const succeeded = state?.ok === true;

  // Empty the bag only once the order is actually confirmed — clearing any
  // earlier would lose the cart if the payment declined.
  useEffect(() => {
    if (succeeded) clear();
  }, [succeeded, clear]);

  // A field error in an earlier step is invisible from step 3, so jump back.
  useEffect(() => {
    if (state?.ok !== false || !state.fieldErrors) return;

    const keys = Object.keys(state.fieldErrors);
    if (keys.some((key) => key === "email")) setStep(1);
    else if (keys.some((key) => key.startsWith("address"))) setStep(2);
  }, [state]);

  if (succeeded) {
    return <OrderConfirmation order={state.data} />;
  }

  if (!hasHydrated) return <CartSkeleton />;

  if (lines.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-border-soft py-24 text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-cream-200">
          <ShoppingBag className="size-8 text-clay-400" aria-hidden="true" />
        </div>
        <h2 className="mt-6 font-display text-2xl text-ink-800">Nothing to check out</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">
          Your bag is empty. Add something you like and come back.
        </p>
        <ButtonLink href="/shop" size="lg" className="mt-7">
          Browse the shop
        </ButtonLink>
      </div>
    );
  }

  const fieldError = (name: string) => state?.ok === false ? state.fieldErrors?.[name]?.[0] : undefined;


  // React clears an uncontrolled form once the action resolves, so failed
  // submissions repopulate from the values the server echoed back.
  const kept = (name: string, fallback = "") =>
    (state?.ok === false ? state.values?.[name] : undefined) ?? fallback;
  /**
   * Move forward only once the current step's fields are valid.
   *
   * `reportValidity()` checks the whole form, but hidden steps are barred from
   * constraint validation — so in practice this validates exactly the step on
   * screen, and shows the browser's own message on the offending field.
   */
  const advanceTo = (target: number) => {
    if (target > step && formRef.current && !formRef.current.reportValidity()) return;
    setStep(target);
  };

  return (
    <form ref={formRef} action={formAction} className="grid gap-10 lg:grid-cols-[1fr_400px]">
      {/* The cart is re-priced server-side; this is just the manifest. */}
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          lines.map((line) => ({
            slug: line.slug,
            name: line.name,
            variant: line.variantLabel,
            price: line.price,
            quantity: line.quantity,
            image: line.image,
          })),
        )}
      />

      <div>
        {/* Stepper */}
        <ol className="flex items-center gap-2 pb-8">
          {STEPS.map((item, index) => {
            const done = step > item.id;
            const active = step === item.id;
            return (
              <li key={item.id} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(item.id)}
                  className="flex items-center gap-2 text-left"
                  aria-current={active ? "step" : undefined}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors duration-400",
                      done
                        ? "bg-leaf-500 text-cream-50"
                        : active
                          ? "bg-ink-800 text-cream-50"
                          : "bg-cream-200 text-ink-400",
                    )}
                  >
                    {done ? <Check className="size-4" aria-hidden="true" /> : item.id}
                  </span>
                  <span
                    className={cn(
                      "hidden text-sm transition-colors sm:block",
                      active ? "font-medium text-ink-800" : "text-ink-400",
                    )}
                  >
                    {item.label}
                  </span>
                </button>
                {index < STEPS.length - 1 && (
                  <span className="h-px flex-1 bg-border-soft" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>

        {state?.ok === false && (
          <div className="mb-6">
            <FormError message={state.error} />
          </div>
        )}

        <div className="relative">
          <div>
            {/* Step 1 — contact */}
            <Step index={1} current={step} labelledBy="step-1-heading">
                <h2 id="step-1-heading" className="font-display text-2xl text-ink-800">
                  How can we reach you?
                </h2>
                <p className="mt-1.5 text-sm text-ink-500">
                  We&rsquo;ll send your order confirmation and tracking here.
                </p>

                <div className="mt-6 space-y-4">
                  <Input
                    label="Email address"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    defaultValue={kept("email", defaultEmail ?? "")}
                    placeholder="you@example.com"
                    error={fieldError("email")}
                  />

                  <p className="text-xs text-ink-400">
                    Have an account?{" "}
                    <Link href="/sign-in?next=/checkout" className="link-underline text-rose-600">
                      Sign in
                    </Link>{" "}
                    to save this order to your history.
                  </p>
                </div>

                <Button type="button" onClick={() => advanceTo(2)} size="lg" className="mt-8">
                  Continue to delivery
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
            </Step>

            {/* Step 2 — delivery */}
            <Step index={2} current={step} labelledBy="step-2-heading">
                <h2 id="step-2-heading" className="font-display text-2xl text-ink-800">
                  Where should it go?
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full name"
                    name="fullName"
                    required
                    autoComplete="name"
                    className="sm:col-span-2"
                    error={fieldError("address.fullName")}
                    defaultValue={kept("fullName")}
                  />
                  <Input
                    label="Phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    error={fieldError("address.phone")}
                    defaultValue={kept("phone")}
                  />
                  <Input
                    label="PIN code"
                    name="postalCode"
                    required
                    autoComplete="postal-code"
                    inputMode="numeric"
                    error={fieldError("address.postalCode")}
                    defaultValue={kept("postalCode")}
                  />
                  <Input
                    label="Address"
                    name="line1"
                    required
                    autoComplete="address-line1"
                    placeholder="House / flat, street"
                    className="sm:col-span-2"
                    error={fieldError("address.line1")}
                    defaultValue={kept("line1")}
                  />
                  <Input
                    label="Apartment, landmark (optional)"
                    name="line2"
                    autoComplete="address-line2"
                    className="sm:col-span-2"
                    error={fieldError("address.line2")}
                    defaultValue={kept("line2")}
                  />
                  <Input
                    label="City"
                    name="city"
                    required
                    autoComplete="address-level2"
                    error={fieldError("address.city")}
                    defaultValue={kept("city")}
                  />
                  <Input
                    label="State"
                    name="state"
                    required
                    autoComplete="address-level1"
                    error={fieldError("address.state")}
                    defaultValue={kept("state")}
                  />
                  <Input
                    label="Country"
                    name="country"
                    required
                    defaultValue={kept("country", "India")}
                    autoComplete="country-name"
                    className="sm:col-span-2"
                    error={fieldError("address.country")}
                  />
                  <Textarea
                    label="Order notes (optional)"
                    name="notes"
                    rows={3}
                    placeholder="Gift message, colour preferences, delivery instructions…"
                    className="sm:col-span-2"
                    error={fieldError("notes")}
                    defaultValue={kept("notes")}
                  />
                </div>

                <div className="mt-8 flex gap-3">
                  <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back
                  </Button>
                  <Button type="button" size="lg" onClick={() => advanceTo(3)} className="flex-1">
                    Continue to payment
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
            </Step>

            {/* Step 3 — payment */}
            <Step index={3} current={step} labelledBy="step-3-heading">
                <h2 id="step-3-heading" className="font-display text-2xl text-ink-800">
                  How would you like to pay?
                </h2>

                {env.paymentsMode === "mock" && (
                  <p className="mt-3 rounded-xl border border-marigold-300/60 bg-marigold-300/15 px-4 py-3 text-xs leading-relaxed text-ink-600">
                    <strong className="font-semibold">Test mode.</strong> No real payment is taken
                    and no card details are collected. Every method places a genuine order so the
                    full flow can be checked end to end — a total ending in <code>.99</code> will
                    simulate a declined payment.
                  </p>
                )}

                <div className="mt-6">
                  <PaymentMethods
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    mockMode={env.paymentsMode === "mock"}
                  />
                </div>

                <div className="mt-8 flex gap-3">
                  <Button type="button" variant="outline" size="lg" onClick={() => setStep(2)}>
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back
                  </Button>
                  <div className="flex-1">
                    <SubmitButton total={totals.total} />
                  </div>
                </div>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-400">
                  <Lock className="size-3" aria-hidden="true" />
                  Your details are sent over an encrypted connection
                </p>
            </Step>
          </div>
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[var(--radius-card)] bg-cream-100 p-6">
          <h2 className="font-display text-lg text-ink-800">
            Order summary
            <span className="ml-2 text-sm font-normal text-ink-400">({totals.count})</span>
          </h2>

          <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
            {lines.map((line) => {
              const product = getProduct(line.slug);
              return (
                <li key={line.key} className="flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-cream-200">
                    {product && <ProductImage product={product} sizes="64px" alt={line.name} />}
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink-800 text-[10px] font-semibold text-cream-50">
                      {line.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13px] font-medium text-ink-800">{line.name}</p>
                    {line.variantLabel && (
                      <p className="text-xs text-ink-400">{line.variantLabel}</p>
                    )}
                  </div>
                  <p className="shrink-0 text-[13px] font-medium tabular-nums text-ink-800">
                    {formatPrice(line.price * line.quantity)}
                  </p>
                </li>
              );
            })}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-border-soft pt-4 text-sm">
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
            <div className="flex justify-between border-t border-border-soft pt-2.5 font-display text-xl text-ink-900">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
            </div>
          </dl>
        </div>
      </aside>
    </form>
  );
}
