"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/store/cart";
import { ProductImage } from "@/components/art/ProductImage";
import { TiltCard } from "@/components/motion/Magnetic";
import type { Product } from "@/types/catalog";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  className?: string;
  sizes?: string;
}

export function ProductCard({ product, priority, className, sizes }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleQuickAdd = (event: React.MouseEvent) => {
    // The whole card is a link — don't navigate when the add button is hit.
    event.preventDefault();
    event.stopPropagation();

    const defaultVariant = product.variants[0] ?? null;

    addItem({
      slug: product.slug,
      name: product.name,
      variantId: defaultVariant?.id ?? null,
      variantLabel: defaultVariant?.label ?? null,
      price: product.price + (defaultVariant?.priceDelta ?? 0),
      image: product.images[0] ?? null,
    });

    toast.success(`${product.name} added to your bag`, {
      action: { label: "View bag", onClick: openCart },
    });
  };

  return (
    <TiltCard className={cn("group h-full", className)} max={6}>
      <Link
        href={`/product/${product.slug}`}
        className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-cream-100 shadow-[var(--shadow-soft)] transition-shadow duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[var(--shadow-float)]"
      >
        <div className="relative aspect-4/5 overflow-hidden bg-cream-200">
          <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]">
            <ProductImage product={product} priority={priority} sizes={sizes} />
          </div>

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.isNew && (
              <span className="rounded-full bg-leaf-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                New
              </span>
            )}
            {product.bestseller && (
              <span className="rounded-full bg-ink-800/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50 backdrop-blur-sm">
                Bestseller
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                −{discount}%
              </span>
            )}
          </div>

          {/* Quick add — slides up on hover, always reachable by keyboard */}
          <motion.button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to bag`}
            className={cn(
              "absolute bottom-3 right-3 grid size-11 place-items-center rounded-full",
              "bg-cream-50 text-ink-800 shadow-[var(--shadow-lift)]",
              "translate-y-3 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              "group-hover:translate-y-0 group-hover:opacity-100",
              "focus-visible:translate-y-0 focus-visible:opacity-100",
              "hover:bg-rose-500 hover:text-cream-50",
            )}
            whileTap={{ scale: 0.9 }}
          >
            <Plus className="size-5" aria-hidden="true" />
          </motion.button>

          {/* Colour swatches */}
          {product.variants.length > 1 && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              {product.variants.slice(0, 4).map((variant) => (
                <span
                  key={variant.id}
                  title={variant.label}
                  className="size-3.5 rounded-full border border-cream-50/80 shadow-sm"
                  style={{ backgroundColor: variant.swatch }}
                />
              ))}
              {product.variants.length > 4 && (
                <span className="ml-0.5 text-[10px] font-medium text-cream-50 drop-shadow">
                  +{product.variants.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-display text-[17px] leading-snug text-ink-800 transition-colors duration-300 group-hover:text-rose-600">
            {product.name}
          </h3>

          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-500">
            {product.shortDescription}
          </p>

          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg text-ink-900">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-xs text-ink-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 text-xs text-ink-500">
              <Star className="size-3.5 fill-marigold-400 text-marigold-400" aria-hidden="true" />
              <span className="tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-ink-400">({product.reviewCount})</span>
            </div>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
