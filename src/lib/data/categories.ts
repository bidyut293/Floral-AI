import type { Category } from "@/types/catalog";

export const categories: Category[] = [
  {
    slug: "bouquets",
    name: "Flower Bouquets",
    tagline: "Blooms that never wilt",
    description:
      "Full crochet bouquets wrapped in a hand-stitched cone — our signature piece. Every rose is coiled petal by petal, then wired onto a stem and arranged by hand. Made for anniversaries, proposals and the kind of gift someone keeps on the shelf for years.",
    art: { kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    order: 1,
  },
  {
    slug: "keychains",
    name: "Keychains & Bag Charms",
    tagline: "A little bloom on every zip",
    description:
      "Pocket-sized bouquets, lavender sprigs and single stems finished with a lobster clasp. Light enough to live on a bag strap, sturdy enough to survive a daily commute.",
    art: { kind: "lavender", palette: ["#8f7cc4", "#6f5aa8", "#4e7540", "#faf4e9"] },
    order: 2,
  },
  {
    slug: "hair-accessories",
    name: "Hair Accessories",
    tagline: "Petals, pinned",
    description:
      "Sunflower clips, daisy pins and flower scrunchies mounted on smooth metal bases that hold without snagging. Our most-gifted category, and the easiest way to wear something handmade every day.",
    art: { kind: "sunflower", palette: ["#eeb02f", "#d18d10", "#734d31", "#faf4e9"] },
    order: 3,
  },
  {
    slug: "home-living",
    name: "Home & Living",
    tagline: "Softness underfoot and on the table",
    description:
      "Round table mats, coasters and doilies worked in the round from a single centre. Cotton-blend yarn that washes well and only gets softer with use.",
    art: { kind: "doily", palette: ["#f3e8d7", "#d6bd9c", "#2f4a2a", "#faf4e9"] },
    order: 4,
  },
  {
    slug: "wearables",
    name: "Scarves & Wearables",
    tagline: "Warmth, one row at a time",
    description:
      "Striped scarves, cowls and wrist warmers in soft acrylic-wool blends. A full-length scarf is roughly forty hours of work, which is why we only make a handful each season.",
    art: { kind: "stripes", palette: ["#91633f", "#faf4e9", "#b3835c", "#f3e8d7"] },
    order: 5,
  },
  {
    slug: "single-stems",
    name: "Single Stems & Pots",
    tagline: "One perfect flower",
    description:
      "Individual roses, tulips and daisies on wired stems, plus small potted arrangements. Buy one as a note-with-a-gift, or build your own bunch stem by stem.",
    art: { kind: "tulip", palette: ["#de5a6c", "#a81a33", "#4e7540", "#faf4e9"] },
    order: 6,
  },
];

export const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

export function getCategory(slug: string): Category | undefined {
  return categoryBySlug.get(slug);
}
