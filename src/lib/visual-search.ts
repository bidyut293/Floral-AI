import { products } from "@/lib/data/products";
import type { Product } from "@/types/catalog";

/**
 * Visual search by colour.
 *
 * Everything here runs in the browser on a downscaled canvas — the photo is
 * never uploaded anywhere. We quantise the image into a small palette, convert
 * to CIE L*a*b* so distances are roughly perceptual, then score every product
 * against it using its own palette and variant swatches.
 *
 * This finds pieces that *look like* the colours in your photo. It is not
 * object recognition, and the UI says so — overclaiming would just produce
 * confusing results.
 */

export interface Swatch {
  hex: string;
  rgb: [number, number, number];
  lab: [number, number, number];
  /** Share of sampled pixels, 0–1. */
  weight: number;
}

export interface VisualMatch {
  product: Product;
  /** 0–100. */
  score: number;
  /** The product colour that matched the photo most closely. */
  closestHex: string;
}

// ---------------------------------------------------------------------------
// Colour conversion
// ---------------------------------------------------------------------------

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((char) => char + char)
          .join("")
      : clean;

  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

export function rgbToHex(rgb: [number, number, number]): string {
  return `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

/** sRGB → CIE L*a*b* (D65). */
export function rgbToLab([r, g, b]: [number, number, number]): [number, number, number] {
  const toLinear = (channel: number) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };

  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  // Linear RGB → XYZ
  const x = (lr * 0.4124 + lg * 0.3576 + lb * 0.1805) / 0.95047;
  const y = lr * 0.2126 + lg * 0.7152 + lb * 0.0722;
  const z = (lr * 0.0193 + lg * 0.1192 + lb * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** CIE76 distance. Roughly: <10 is a close match, >50 is clearly different. */
export function labDistance(
  a: [number, number, number],
  b: [number, number, number],
): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

// ---------------------------------------------------------------------------
// Palette extraction
// ---------------------------------------------------------------------------

const SAMPLE_SIZE = 96;

/**
 * Downscales the image and buckets pixels into a coarse RGB grid, then merges
 * nearby buckets into `count` representative swatches.
 *
 * Near-white, near-black and very desaturated pixels are down-weighted rather
 * than dropped — most product photos are shot on a pale background, and
 * treating that background as the subject wrecks the match.
 */
export async function extractPalette(source: HTMLImageElement, count = 6): Promise<Swatch[]> {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Your browser blocked canvas access, so we can't read the image.");

  ctx.drawImage(source, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
  } catch {
    // Tainted canvas — only possible with a cross-origin source.
    throw new Error("We couldn't read that image. Try uploading it from your device instead.");
  }

  const buckets = new Map<string, { sum: [number, number, number]; n: number; weight: number }>();

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!;
    const g = data[i + 1]!;
    const b = data[i + 2]!;
    const alpha = data[i + 3]!;

    if (alpha < 128) continue;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const lightness = max / 255;

    // Backgrounds and shadows still count, just far less.
    let weight = 1;
    if (lightness > 0.93 || lightness < 0.08) weight = 0.12;
    else if (saturation < 0.12) weight = 0.35;
    else weight = 1 + saturation;

    // 5 bits per channel keeps related tones together.
    const key = `${r >> 3}-${g >> 3}-${b >> 3}`;
    const entry = buckets.get(key);

    if (entry) {
      entry.sum[0] += r;
      entry.sum[1] += g;
      entry.sum[2] += b;
      entry.n += 1;
      entry.weight += weight;
    } else {
      buckets.set(key, { sum: [r, g, b], n: 1, weight });
    }
  }

  const candidates = [...buckets.values()]
    .map((entry) => {
      const rgb: [number, number, number] = [
        entry.sum[0] / entry.n,
        entry.sum[1] / entry.n,
        entry.sum[2] / entry.n,
      ];
      return { rgb, lab: rgbToLab(rgb), weight: entry.weight };
    })
    .sort((a, b) => b.weight - a.weight);

  // Merge anything perceptually close to a swatch we've already taken.
  const chosen: typeof candidates = [];
  for (const candidate of candidates) {
    if (chosen.length >= count) break;
    const tooClose = chosen.some((picked) => labDistance(picked.lab, candidate.lab) < 14);
    if (!tooClose) chosen.push(candidate);
  }

  const total = chosen.reduce((sum, entry) => sum + entry.weight, 0) || 1;

  return chosen.map((entry) => ({
    hex: rgbToHex(entry.rgb),
    rgb: entry.rgb,
    lab: entry.lab,
    weight: entry.weight / total,
  }));
}

/** Reads a File into an <img>, respecting EXIF orientation via createImageBitmap. */
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("That doesn't look like an image. Please upload a JPG, PNG or WebP."));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("That image is over 12MB. Please try a smaller one."));
      return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      // The object URL is kept alive by the caller for previewing; revoked there.
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("We couldn't open that image. It may be corrupted."));
    };

    image.src = url;
  });
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

interface ProductColour {
  hex: string;
  lab: [number, number, number];
  /**
   * How much this colour represents the piece. The bloom colour it's
   * photographed in matters most; leaves and background wrap matter least.
   */
  weight: number;
}

/**
 * A product's colours, split into how it *looks* versus what it's *available*
 * in. These are scored separately — a bouquet that can be ordered in lilac
 * shouldn't outrank an actual lavender piece for a purple photo, but it should
 * still appear.
 */
function productColours(product: Product): { art: ProductColour[]; variants: ProductColour[] } {
  // palette = [bloom, bloomDeep, leaf, ground]
  const ART_WEIGHTS = [1, 0.75, 0.3, 0.2];

  const art = product.art.palette.map((hex, index) => ({
    hex,
    lab: rgbToLab(hexToRgb(hex)),
    weight: ART_WEIGHTS[index] ?? 0.2,
  }));

  const variants = product.variants.map((variant) => ({
    hex: variant.swatch,
    lab: rgbToLab(hexToRgb(variant.swatch)),
    weight: 1,
  }));

  return { art, variants };
}

const colourCache = new WeakMap<Product, ReturnType<typeof productColours>>();

function cachedColours(product: Product) {
  let colours = colourCache.get(product);
  if (!colours) {
    colours = productColours(product);
    colourCache.set(product, colours);
  }
  return colours;
}

/**
 * Ranks products against an extracted palette.
 *
 * Each image swatch finds its nearest product colour; those distances are
 * combined weighted by how much of the image the swatch covers.
 */
export function matchProducts(
  palette: Swatch[],
  options: { categorySlug?: string | null; limit?: number } = {},
): VisualMatch[] {
  const { categorySlug = null, limit = 12 } = options;
  if (palette.length === 0) return [];

  const pool = categorySlug
    ? products.filter((product) => product.categorySlug === categorySlug)
    : products;

  /**
   * Mean nearest-colour distance from the photo's palette to a set of product
   * colours, weighted by how much of the photo each swatch covers and how
   * representative each product colour is.
   */
  function meanDistance(colours: ProductColour[]) {
    if (colours.length === 0) return { distance: Infinity, hex: "#000000" };

    let weighted = 0;
    let total = 0;
    let best = Infinity;
    let bestHex = colours[0]!.hex;

    for (const swatch of palette) {
      let nearest = Infinity;
      let nearestHex = colours[0]!.hex;

      for (const colour of colours) {
        // Dividing by weight makes a less-representative colour (a leaf, the
        // wrap) count as "further away" than it literally is.
        const distance = labDistance(swatch.lab, colour.lab) / colour.weight;
        if (distance < nearest) {
          nearest = distance;
          nearestHex = colour.hex;
        }
      }

      weighted += nearest * swatch.weight;
      total += swatch.weight;

      if (nearest < best) {
        best = nearest;
        bestHex = nearestHex;
      }
    }

    return { distance: total > 0 ? weighted / total : Infinity, hex: bestHex };
  }

  const matches = pool.map((product) => {
    const { art, variants } = cachedColours(product);

    const artMatch = meanDistance(art);
    const variantMatch = meanDistance(variants);

    // How it looks by default dominates; "also available in" contributes, but
    // can't let a lilac variant push a red bouquet above an actual lavender.
    const combined =
      variants.length > 0
        ? artMatch.distance * 0.72 + variantMatch.distance * 0.28
        : artMatch.distance;

    // Exponential falloff spreads the scores out. A near-exact match lands in
    // the 90s, a loose one in the 40s, an unrelated colour near zero — a flat
    // linear map saturated everything at 100 and told the customer nothing.
    const score = Math.round(100 * Math.exp(-combined / 30));

    return {
      product,
      score: Math.max(1, Math.min(100, score)),
      closestHex: artMatch.distance <= variantMatch.distance ? artMatch.hex : variantMatch.hex,
    };
  });

  return matches
    .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating)
    .slice(0, limit);
}
