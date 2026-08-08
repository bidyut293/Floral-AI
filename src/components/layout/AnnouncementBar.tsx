"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, Sparkles, Truck, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { activePromotions, type Promotion } from "@/lib/data/promotions";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "floral-ai-announcement-dismissed";
const ROTATE_MS = 5200;

const ICONS: Record<NonNullable<Promotion["emphasis"]>, typeof Tag> = {
  sale: Tag,
  shipping: Truck,
  info: Sparkles,
};

/**
 * Rotating offers bar above the header.
 *
 * Dismissal is remembered in localStorage, keyed by the set of live promotions
 * — so closing it hides it for good, but adding a *new* offer brings it back
 * rather than being silently hidden forever.
 */
export function AnnouncementBar({
  onVisibilityChange,
}: {
  /** Lets the header adjust the page's top offset as the bar appears/closes. */
  onVisibilityChange?: (visible: boolean) => void;
}) {
  const promos = activePromotions();
  const signature = promos.map((promo) => promo.id).join("|");

  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  // Read dismissal after mount so the server and client agree on first paint.
  useEffect(() => {
    if (promos.length === 0) return;
    try {
      setVisible(window.localStorage.getItem(STORAGE_KEY) !== signature);
    } catch {
      setVisible(true);
    }
  }, [signature, promos.length]);

  useEffect(() => {
    onVisibilityChange?.(visible);
  }, [visible, onVisibilityChange]);

  // Rotate through the offers.
  useEffect(() => {
    if (!visible || promos.length < 2 || prefersReduced) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % promos.length);
    }, ROTATE_MS);

    return () => clearInterval(timer);
  }, [visible, promos.length, prefersReduced]);

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, signature);
    } catch {
      // Private mode — dismissing for this session only is fine.
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      toast.success(`Code ${code} copied`);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error(`Couldn't copy — the code is ${code}`);
    }
  };

  if (!visible || promos.length === 0) return null;

  const promo = promos[index]!;
  const Icon = ICONS[promo.emphasis ?? "info"];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 40, opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden bg-ink-800 text-cream-100"
        role="region"
        aria-label="Offers and announcements"
      >
        {/* Subtle animated sheen so the bar catches the eye once, not constantly */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-rose-400/15 to-transparent"
        />

        <div className="container-page relative flex h-10 items-center justify-center gap-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={promo.id}
              initial={prefersReduced ? false : { y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={prefersReduced ? undefined : { y: -14, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-w-0 items-center gap-2.5 text-[13px]"
            >
              <Icon className="size-3.5 shrink-0 text-rose-300" aria-hidden="true" />

              <Link href={promo.href} className="truncate hover:text-cream-50">
                {promo.message}
              </Link>

              {promo.code && (
                <button
                  type="button"
                  onClick={() => copyCode(promo.code!)}
                  aria-label={`Copy discount code ${promo.code}`}
                  className={cn(
                    "group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-dashed",
                    "border-rose-300/60 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider",
                    "transition-colors duration-300 hover:border-rose-300 hover:bg-rose-400/15",
                  )}
                >
                  {promo.code}
                  {copied === promo.code ? (
                    <Check className="size-3 text-leaf-300" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                  )}
                </button>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Progress dots */}
          {promos.length > 1 && (
            <div className="absolute right-12 hidden items-center gap-1.5 sm:flex">
              {promos.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(dotIndex)}
                  aria-label={`Show offer ${dotIndex + 1} of ${promos.length}`}
                  aria-current={dotIndex === index}
                  className={cn(
                    "size-1.5 rounded-full transition-all duration-400",
                    dotIndex === index ? "w-4 bg-rose-300" : "bg-cream-200/30 hover:bg-cream-200/60",
                  )}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss announcements"
            className="absolute right-4 grid size-6 place-items-center rounded-full text-cream-200/60 transition-colors hover:bg-cream-200/10 hover:text-cream-50"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
