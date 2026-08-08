"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Heart,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Ruler,
  ScanFace,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { useCartStore } from "@/lib/store/cart";
import { ProductImage } from "@/components/art/ProductImage";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import type { Category, Product } from "@/types/catalog";

const GALLERY_SHOTS = 4;

export function ProductDetail({ product, category }: { product: Product; category?: Category }) {
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [activeShot, setActiveShot] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [openPanel, setOpenPanel] = useState<string | null>("details");

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const variant = product.variants.find((option) => option.id === variantId) ?? null;
  const unitPrice = product.price + (variant?.priceDelta ?? 0);
  const shotCount = product.images.length || GALLERY_SHOTS;

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleAdd = () => {
    addItem(
      {
        slug: product.slug,
        name: product.name,
        variantId: variant?.id ?? null,
        variantLabel: variant?.label ?? null,
        price: unitPrice,
        image: product.images[0] ?? null,
      },
      quantity,
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2200);

    toast.success(`${quantity} × ${product.name} added`, {
      description: variant?.label,
      action: { label: "View bag", onClick: openCart },
    });
  };

  const panels = [
    {
      id: "details",
      label: "Details & materials",
      icon: Package,
      content: (
        <dl className="space-y-3 text-sm">
          <div className="flex gap-3">
            <dt className="w-28 shrink-0 text-ink-400">Materials</dt>
            <dd className="text-ink-600">{product.materials.join(", ")}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-28 shrink-0 text-ink-400">Size</dt>
            <dd className="text-ink-600">{product.dimensions}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-28 shrink-0 text-ink-400">Made</dt>
            <dd className="text-ink-600">By hand, to order, in India</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-28 shrink-0 text-ink-400">Dispatch</dt>
            <dd className="text-ink-600">
              {product.leadTimeDays[0]}–{product.leadTimeDays[1]} working days
            </dd>
          </div>
        </dl>
      ),
    },
    {
      id: "care",
      label: "Care instructions",
      icon: RefreshCw,
      content: <p className="text-sm leading-relaxed text-ink-600">{product.care}</p>,
    },
    {
      id: "shipping",
      label: "Shipping & returns",
      icon: Truck,
      content: (
        <div className="space-y-3 text-sm leading-relaxed text-ink-600">
          <p>
            Free shipping on orders over {formatPrice(siteConfig.freeShippingThreshold)}. Below
            that, a flat {formatPrice(siteConfig.flatShippingFee)} anywhere in India.
          </p>
          <p>
            Because everything is made to order we can&rsquo;t accept returns on custom colours, but
            if a piece arrives damaged or isn&rsquo;t what you ordered, tell us within 7 days and
            we&rsquo;ll remake or refund it — no argument.
          </p>
        </div>
      ),
    },
    {
      id: "wholesale",
      label: "Wholesale pricing",
      icon: ShieldCheck,
      content: (
        <div className="space-y-3 text-sm leading-relaxed text-ink-600">
          <p>
            From {product.wholesale.minQty} units this piece is{" "}
            <strong className="font-semibold text-ink-800">
              {formatPrice(product.wholesale.unitPrice)}
            </strong>{" "}
            each — {Math.round((1 - product.wholesale.unitPrice / product.price) * 100)}% below
            retail.
          </p>
          <Link href="/wholesale" className="link-underline inline-block font-medium text-rose-600">
            Request a wholesale quote
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="container-page grid gap-10 pb-20 lg:grid-cols-2 lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-4/5 overflow-hidden rounded-[var(--radius-card)] bg-cream-200 shadow-[var(--shadow-lift)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeShot}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ProductImage
                product={product}
                index={activeShot}
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1.5">
            {product.isNew && (
              <span className="rounded-full bg-leaf-500 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                New
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-rose-500 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                Save {discount}%
              </span>
            )}
          </div>
        </div>

        {/* Thumbnails */}
        <div className="mt-3 grid grid-cols-4 gap-3">
          {Array.from({ length: shotCount }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActiveShot(index)}
              aria-label={`View image ${index + 1} of ${shotCount}`}
              aria-current={activeShot === index}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl bg-cream-200 transition-all duration-400",
                activeShot === index
                  ? "ring-2 ring-rose-500 ring-offset-2 ring-offset-cream-50"
                  : "opacity-65 hover:opacity-100",
              )}
            >
              <ProductImage product={product} index={index} sizes="120px" />
            </button>
          ))}
        </div>
      </div>

      {/* Purchase panel */}
      <div>
        {category && (
          <Link
            href={`/shop/${category.slug}`}
            className="link-underline text-[11px] uppercase tracking-[0.2em] text-rose-600"
          >
            {category.name}
          </Link>
        )}

        <h1 className="mt-3 font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink-900">
          {product.name}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="flex" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "size-4",
                    i < Math.round(product.rating)
                      ? "fill-marigold-400 text-marigold-400"
                      : "text-cream-300",
                  )}
                  aria-hidden="true"
                />
              ))}
            </span>
            <span className="text-sm text-ink-500">
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>

          <span className="flex items-center gap-1.5 text-sm text-leaf-500">
            <span className="size-1.5 rounded-full bg-leaf-400" aria-hidden="true" />
            {product.inStock ? "Available to order" : "Currently unavailable"}
          </span>
        </div>

        <div className="mt-6 flex items-baseline gap-3">
          <span className="font-display text-4xl font-semibold text-ink-900">
            {formatPrice(unitPrice)}
          </span>
          {product.compareAtPrice && (
            <span className="text-lg text-ink-400 line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        <p className="mt-5 text-[15px] leading-relaxed text-ink-600">{product.description}</p>

        {/* Variants */}
        {product.variants.length > 1 && (
          <fieldset className="mt-8">
            <legend className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400">
              Colour
              {variant && <span className="ml-2 normal-case tracking-normal text-ink-600">{variant.label}</span>}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.variants.map((option) => {
                const selected = option.id === variantId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setVariantId(option.id)}
                    aria-label={option.label}
                    aria-pressed={selected}
                    title={option.label}
                    className={cn(
                      "relative grid size-11 place-items-center rounded-full transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      selected
                        ? "ring-2 ring-ink-800 ring-offset-2 ring-offset-cream-50"
                        : "ring-1 ring-border-soft hover:ring-ink-800/40",
                    )}
                    style={{ backgroundColor: option.swatch }}
                  >
                    {selected && (
                      <Check
                        className="size-4 text-cream-50 mix-blend-difference"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Quantity + add */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border border-border-soft p-1">
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="grid size-10 place-items-center rounded-full text-ink-600 transition-colors hover:bg-cream-200 disabled:opacity-40"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.min(99, current + 1))}
              disabled={quantity >= 99}
              aria-label="Increase quantity"
              className="grid size-10 place-items-center rounded-full text-ink-600 transition-colors hover:bg-cream-200 disabled:opacity-40"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>

          <Magnetic strength={0.2} className="min-w-0 flex-1">
            <Button
              onClick={handleAdd}
              disabled={!product.inStock}
              size="lg"
              className="w-full"
            >
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="size-4" aria-hidden="true" />
                    Added to bag
                  </motion.span>
                ) : (
                  <motion.span
                    key="add"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    Add to bag · {formatPrice(unitPrice * quantity)}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </Magnetic>

          <button
            type="button"
            onClick={() => toast("Saved for later", { description: product.name })}
            aria-label="Save for later"
            className="grid size-12 shrink-0 place-items-center rounded-full border border-border-soft text-ink-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
          >
            <Heart className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Try-on */}
        <Link
          href={`/try-on?product=${product.slug}`}
          className="group mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-rose-300 bg-rose-50/50 px-5 py-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-rose-400 hover:bg-rose-50"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-500 text-cream-50 transition-transform duration-500 group-hover:scale-105">
            <ScanFace className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-ink-800">See it on you first</span>
            <span className="mt-0.5 block text-xs text-ink-500">
              Add a photo and we&rsquo;ll place it for you — nothing leaves your device.
            </span>
          </span>
          <ArrowRight
            className="size-4 shrink-0 text-rose-500 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>

        {/* Reassurance */}
        <ul className="mt-4 grid gap-3 rounded-2xl bg-cream-100 p-5 sm:grid-cols-2">
          {[
            { icon: Truck, text: `Free shipping over ${formatPrice(siteConfig.freeShippingThreshold)}` },
            { icon: Package, text: "Gift wrapped at no extra cost" },
            { icon: Ruler, text: "Custom sizes on request" },
            { icon: ShieldCheck, text: "Remade free if it arrives damaged" },
          ].map((item) => (
            <li key={item.text} className="flex items-center gap-2.5 text-[13px] text-ink-600">
              <item.icon className="size-4 shrink-0 text-rose-500" aria-hidden="true" />
              {item.text}
            </li>
          ))}
        </ul>

        {/* Accordions */}
        <div className="mt-8 divide-y divide-border-soft border-y border-border-soft">
          {panels.map((panel) => {
            const open = openPanel === panel.id;
            return (
              <div key={panel.id}>
                <h2>
                  <button
                    type="button"
                    onClick={() => setOpenPanel(open ? null : panel.id)}
                    aria-expanded={open}
                    aria-controls={`panel-${panel.id}`}
                    className="flex w-full items-center gap-3 py-4 text-left"
                  >
                    <panel.icon className="size-4 text-ink-400" aria-hidden="true" />
                    <span className="flex-1 text-sm font-medium text-ink-800">{panel.label}</span>
                    <Plus
                      className={cn(
                        "size-4 text-ink-400 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        open && "rotate-45",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h2>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`panel-${panel.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 pl-7">{panel.content}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
