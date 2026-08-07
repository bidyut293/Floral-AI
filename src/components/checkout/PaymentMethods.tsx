"use client";

import { AnimatePresence, motion } from "motion/react";
import { Banknote, CreditCard, Landmark, Smartphone, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types/database";

const METHODS: {
  value: PaymentMethod;
  label: string;
  hint: string;
  icon: typeof CreditCard;
  brands?: string[];
}[] = [
  {
    value: "upi",
    label: "UPI",
    hint: "Google Pay, PhonePe, Paytm, BHIM",
    icon: Smartphone,
    brands: ["GPay", "PhonePe", "Paytm"],
  },
  {
    value: "card",
    label: "Credit / debit card",
    hint: "Visa, Mastercard, RuPay, Amex",
    icon: CreditCard,
    brands: ["Visa", "Mastercard", "RuPay"],
  },
  {
    value: "netbanking",
    label: "Net banking",
    hint: "All major Indian banks",
    icon: Landmark,
    brands: ["HDFC", "ICICI", "SBI", "Axis"],
  },
  {
    value: "wallet",
    label: "Wallet",
    hint: "Paytm, Amazon Pay, Mobikwik",
    icon: Wallet,
  },
  {
    value: "cod",
    label: "Cash on delivery",
    hint: "Pay the courier when it arrives",
    icon: Banknote,
  },
];

/**
 * Payment method picker.
 *
 * In mock mode the card/UPI inputs are shown but deliberately inert — they
 * demonstrate the flow without ever collecting real payment credentials. A
 * live integration should replace these panels with the gateway's own hosted
 * fields, so card data never touches this origin.
 */
export function PaymentMethods({
  value,
  onChange,
  mockMode,
}: {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  mockMode: boolean;
}) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="sr-only">Payment method</legend>

      {METHODS.map((method) => {
        const selected = value === method.value;

        return (
          <div
            key={method.value}
            className={cn(
              "overflow-hidden rounded-2xl border transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
              selected
                ? "border-rose-400 bg-rose-50/45 shadow-[var(--shadow-soft)]"
                : "border-border-soft hover:border-ink-800/25",
            )}
          >
            <label className="flex cursor-pointer items-center gap-3.5 p-4">
              <input
                type="radio"
                name="paymentMethod"
                value={method.value}
                checked={selected}
                onChange={() => onChange(method.value)}
                className="size-4 shrink-0 accent-rose-500"
              />

              <method.icon
                className={cn("size-5 shrink-0", selected ? "text-rose-500" : "text-ink-400")}
                aria-hidden="true"
              />

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink-800">{method.label}</span>
                <span className="block text-xs text-ink-400">{method.hint}</span>
              </span>

              {method.brands && (
                <span className="hidden shrink-0 gap-1 sm:flex">
                  {method.brands.map((brand) => (
                    <span
                      key={brand}
                      className="rounded border border-border-soft bg-cream-50 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-ink-400"
                    >
                      {brand}
                    </span>
                  ))}
                </span>
              )}
            </label>

            <AnimatePresence initial={false}>
              {selected && (method.value === "card" || method.value === "upi") && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-rose-200/60 p-4">
                    {method.value === "card" ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="mock-card-number"
                            className="mb-1 block text-[11px] font-medium text-ink-500"
                          >
                            Card number
                          </label>
                          <input
                            id="mock-card-number"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="4242 4242 4242 4242"
                            disabled={mockMode}
                            className="h-11 w-full rounded-xl border border-border-soft bg-cream-50 px-3.5 text-sm disabled:cursor-not-allowed disabled:bg-cream-100 disabled:text-ink-400"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="mock-card-expiry"
                            className="mb-1 block text-[11px] font-medium text-ink-500"
                          >
                            Expiry
                          </label>
                          <input
                            id="mock-card-expiry"
                            placeholder="MM / YY"
                            disabled={mockMode}
                            className="h-11 w-full rounded-xl border border-border-soft bg-cream-50 px-3.5 text-sm disabled:cursor-not-allowed disabled:bg-cream-100 disabled:text-ink-400"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="mock-card-cvv"
                            className="mb-1 block text-[11px] font-medium text-ink-500"
                          >
                            CVV
                          </label>
                          <input
                            id="mock-card-cvv"
                            placeholder="123"
                            disabled={mockMode}
                            className="h-11 w-full rounded-xl border border-border-soft bg-cream-50 px-3.5 text-sm disabled:cursor-not-allowed disabled:bg-cream-100 disabled:text-ink-400"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label
                          htmlFor="mock-upi-id"
                          className="mb-1 block text-[11px] font-medium text-ink-500"
                        >
                          UPI ID
                        </label>
                        <input
                          id="mock-upi-id"
                          placeholder="yourname@okhdfcbank"
                          disabled={mockMode}
                          className="h-11 w-full rounded-xl border border-border-soft bg-cream-50 px-3.5 text-sm disabled:cursor-not-allowed disabled:bg-cream-100 disabled:text-ink-400"
                        />
                      </div>
                    )}

                    {mockMode && (
                      <p className="mt-3 text-xs leading-relaxed text-ink-400">
                        These fields are disabled — checkout is running in{" "}
                        <strong className="font-medium text-ink-600">test mode</strong>, so no real
                        payment details are collected or sent anywhere. The order will still be
                        placed so you can see the full flow.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </fieldset>
  );
}
