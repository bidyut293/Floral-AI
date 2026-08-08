import type { Product } from "@/types/catalog";

/** Where on the body a piece is worn or held. */
export type Anchor = "hair" | "neck" | "chest" | "hand";

export interface Placement {
  anchor: Anchor;
  /**
   * Overlay width as a multiple of the detected face width. A hair clip is
   * about half a face wide; a scarf is nearly two.
   */
  widthOfFace: number;
  /** Offsets from the anchor, in face-widths. Positive Y is down. */
  offsetX: number;
  offsetY: number;
  rotation: number;
  /** Copy shown while the user positions the piece. */
  hint: string;
}

/**
 * Try-on placement, derived from category rather than authored per product.
 *
 * Category is the right granularity — every hair clip sits in the same place —
 * and it means adding a product doesn't require remembering to add try-on data.
 * Individual products can still override via `OVERRIDES` below.
 */
const BY_CATEGORY: Record<string, Placement> = {
  "hair-accessories": {
    anchor: "hair",
    widthOfFace: 0.52,
    offsetX: 0.42,
    offsetY: -0.28,
    rotation: -8,
    hint: "Positioned beside your hairline — drag to move it to the other side if you like.",
  },
  wearables: {
    anchor: "neck",
    widthOfFace: 2.1,
    offsetX: 0,
    offsetY: 0.95,
    rotation: 0,
    hint: "Draped across the shoulders. Drag down for a looser drape.",
  },
  bouquets: {
    anchor: "chest",
    widthOfFace: 1.5,
    offsetX: 0,
    offsetY: 1.85,
    rotation: -4,
    hint: "Held at chest height, as you'd hold it in a photo.",
  },
  "single-stems": {
    anchor: "chest",
    widthOfFace: 0.95,
    offsetX: 0.15,
    offsetY: 1.7,
    rotation: -10,
    hint: "Held up beside you. Drag to reposition.",
  },
  keychains: {
    anchor: "hand",
    widthOfFace: 0.7,
    offsetX: -0.95,
    offsetY: 1.9,
    rotation: 4,
    hint: "Hanging at your side, roughly where a bag would be.",
  },
  "home-living": {
    anchor: "chest",
    widthOfFace: 1.7,
    offsetX: 0,
    offsetY: 1.9,
    rotation: 0,
    hint: "Held up to show the size. Drag and scale to compare against a table.",
  },
};

/** Per-product tweaks where the category default doesn't fit. */
const OVERRIDES: Record<string, Partial<Placement>> = {
  "lavender-sprig-bag-charm": { widthOfFace: 0.6, offsetY: 1.75 },
  "heart-bloom-keepsake": { widthOfFace: 0.62, offsetX: -0.85 },
  "rose-scrunchie": { widthOfFace: 0.6, offsetX: 0.48, offsetY: -0.1 },
  "daisy-hair-pin-pair": { widthOfFace: 0.36, offsetX: 0.4, offsetY: -0.35 },
  "chestnut-cream-striped-scarf": { widthOfFace: 2.3, offsetY: 1.0 },
  "ribbed-wrist-warmers": { anchor: "hand", widthOfFace: 0.65, offsetX: -0.9, offsetY: 1.6 },
  "rose-border-table-mat": { widthOfFace: 2.0, offsetY: 2.0 },
};

const FALLBACK: Placement = {
  anchor: "chest",
  widthOfFace: 1.2,
  offsetX: 0,
  offsetY: 1.7,
  rotation: 0,
  hint: "Drag, scale and rotate to place it where you like.",
};

export function placementFor(product: Product): Placement {
  const base = BY_CATEGORY[product.categorySlug] ?? FALLBACK;
  const override = OVERRIDES[product.slug];
  return override ? { ...base, ...override } : base;
}

/** Products that make sense to try on. Everything currently qualifies. */
export function isTryOnable(product: Product): boolean {
  return product.inStock;
}

const ANCHOR_LABELS: Record<Anchor, string> = {
  hair: "Worn in your hair",
  neck: "Worn around the neck",
  chest: "Held up",
  hand: "Held at your side",
};

export function anchorLabel(anchor: Anchor): string {
  return ANCHOR_LABELS[anchor];
}
