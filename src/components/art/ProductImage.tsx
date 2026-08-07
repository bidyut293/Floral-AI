import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";
import { CrochetArt } from "./CrochetArt";

interface ProductImageProps {
  product: Product;
  /** Index into product.images; ignored when there are no photos. */
  index?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  alt?: string;
}

/**
 * Renders real photography when a product has any, and falls back to the
 * procedural illustration when it doesn't. Call sites don't need to care
 * which — they get a correctly-sized, correctly-labelled visual either way.
 */
export function ProductImage({
  product,
  index = 0,
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
  priority = false,
  alt,
}: ProductImageProps) {
  const source = product.images[index];
  const label = alt ?? `${product.name} — handmade crochet by Floral AI`;

  if (source) {
    return (
      <Image
        src={source}
        alt={label}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <CrochetArt
      art={product.art}
      // Varying the seed per index gives multi-shot galleries visible variation.
      seed={index === 0 ? product.slug : `${product.slug}-${index}`}
      label={label}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
