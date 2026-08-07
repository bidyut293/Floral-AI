/** Shapes the procedural SVG renderer knows how to draw. */
export type ArtKind =
  | "rose-bouquet"
  | "rose-single"
  | "tulip"
  | "daisy"
  | "sunflower"
  | "lavender"
  | "leafy-sprig"
  | "doily"
  | "stripes"
  | "granny-square"
  | "potted"
  | "heart";

export interface ProductArt {
  kind: ArtKind;
  /** Ordered: [bloom, bloomDeep, leaf, ground]. Any CSS colour. */
  palette: [string, string, string, string];
}

export interface ProductVariant {
  /** Stable id used in cart keys and order line items. */
  id: string;
  label: string;
  /** Swatch colour shown in the picker. */
  swatch: string;
  /** Added to (or subtracted from) the base price. */
  priceDelta?: number;
  inStock?: boolean;
}

export interface WholesaleTerms {
  minQty: number;
  /** Per-unit price at minQty. */
  unitPrice: number;
}

export interface Product {
  slug: string;
  name: string;
  categorySlug: string;
  price: number;
  /** Struck-through "was" price. Omit when not discounted. */
  compareAtPrice?: number;
  shortDescription: string;
  description: string;
  /**
   * Real photography, served from /public. When empty the procedural
   * `art` below is rendered instead — drop files in and list them here to
   * switch a product over to photos.
   */
  images: string[];
  art: ProductArt;
  variants: ProductVariant[];
  materials: string[];
  dimensions: string;
  care: string;
  /** Everything is made by hand; this is the honest dispatch estimate. */
  leadTimeDays: [number, number];
  inStock: boolean;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  rating: number;
  reviewCount: number;
  tags: string[];
  wholesale: WholesaleTerms;
}

export interface Category {
  slug: string;
  name: string;
  /** Short line used on cards and in the mega menu. */
  tagline: string;
  description: string;
  art: ProductArt;
  /** Drives ordering in nav and listing pages. */
  order: number;
}

export interface ProcessVideo {
  slug: string;
  title: string;
  description: string;
  /** Path under /public/media, or an external URL. */
  src: string | null;
  posterArt: ProductArt;
  durationLabel: string;
  step: number;
}
