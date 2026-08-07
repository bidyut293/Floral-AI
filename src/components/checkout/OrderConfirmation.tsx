"use client";

import { motion } from "motion/react";
import { Check, Mail, Package, Truck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import type { PlacedOrder } from "@/lib/actions/orders";

const METHOD_LABELS: Record<PlacedOrder["paymentMethod"], string> = {
  upi: "UPI",
  card: "Card",
  netbanking: "Net banking",
  wallet: "Wallet",
  cod: "Cash on delivery",
};

/** Animated checkmark drawn with a dash offset. */
function SuccessMark() {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className="mx-auto grid size-20 place-items-center rounded-full bg-leaf-500"
    >
      <svg viewBox="0 0 32 32" className="size-10" aria-hidden="true">
        <motion.path
          d="M8 16.5 13.5 22 24 11"
          fill="none"
          stroke="#fdfaf5"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.25, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    </motion.div>
  );
}

export function OrderConfirmation({ order }: { order: PlacedOrder }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-2xl py-10 text-center"
    >
      <SuccessMark />

      <h1 className="mt-7 font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold tracking-tight text-ink-900">
        Thank you — your order is in
      </h1>

      <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink-500">
        We&rsquo;ve sent a confirmation to{" "}
        <span className="font-medium text-ink-700">{order.email}</span>. Your pieces go on the hook
        next.
      </p>

      <div className="mt-9 rounded-[var(--radius-card)] bg-cream-100 p-6 text-left sm:p-8">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.18em] text-ink-400">Order number</dt>
            <dd className="mt-1 font-display text-2xl text-ink-900">{order.orderNumber}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.18em] text-ink-400">Total paid</dt>
            <dd className="mt-1 font-display text-2xl text-ink-900">{formatPrice(order.total)}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.18em] text-ink-400">Payment</dt>
            <dd className="mt-1 text-sm text-ink-700">
              {METHOD_LABELS[order.paymentMethod]}
              {order.paymentMethod === "cod" && " — pay on arrival"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.18em] text-ink-400">
              Estimated dispatch
            </dt>
            <dd className="mt-1 text-sm text-ink-700">by {order.estimatedDispatch}</dd>
          </div>
        </dl>

        {order.demo && (
          <p className="mt-6 rounded-xl border border-marigold-300/60 bg-marigold-300/15 px-4 py-3 text-xs leading-relaxed text-ink-600">
            <strong className="font-semibold">Demo order.</strong> Supabase isn&rsquo;t connected, so
            this order wasn&rsquo;t saved and no email was sent. Add your credentials from{" "}
            <code>.env.example</code> to persist real orders.
          </p>
        )}
      </div>

      {/* What happens next */}
      <ol className="mt-8 grid gap-4 text-left sm:grid-cols-3">
        {[
          { icon: Mail, title: "Confirmation", body: "A receipt lands in your inbox right away." },
          { icon: Package, title: "We make it", body: "Your pieces are worked by hand, to order." },
          { icon: Truck, title: "On its way", body: "Tracking follows as soon as it ships." },
        ].map((item, index) => (
          <motion.li
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-border-soft p-5"
          >
            <item.icon className="size-5 text-rose-500" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-ink-800">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">{item.body}</p>
          </motion.li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/shop" size="lg">
          Keep shopping
        </ButtonLink>
        <ButtonLink href="/account/orders" variant="outline" size="lg">
          View your orders
        </ButtonLink>
      </div>

      <p className="mt-8 text-xs text-ink-400">
        Questions about this order? Email us at{" "}
        <a href={`mailto:${siteConfig.contact.email}`} className="link-underline text-rose-600">
          {siteConfig.contact.email}
        </a>
        <Check className="sr-only" aria-hidden="true" />
      </p>
    </motion.div>
  );
}
