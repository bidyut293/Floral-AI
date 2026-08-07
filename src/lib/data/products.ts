import type { Product } from "@/types/catalog";

/**
 * The catalogue lives in code rather than the database — see the note at the
 * top of supabase/migrations/0001_init.sql for why.
 *
 * To use real photography for a product, drop the files into
 * `public/products/` and list them in `images`. While that array is empty the
 * procedural <CrochetArt> illustration is rendered instead.
 */

const CARE_YARN =
  "Spot clean with cool water and a drop of mild detergent. Do not wring. Reshape while damp and dry flat, away from direct sun.";

const CARE_WASHABLE =
  "Hand wash cold or machine wash on a delicates cycle inside a mesh bag. Dry flat — never tumble dry.";

export const products: Product[] = [
  // -------------------------------------------------------------------------
  // Bouquets
  // -------------------------------------------------------------------------
  {
    slug: "scarlet-dozen-rose-bouquet",
    name: "Scarlet Dozen Rose Bouquet",
    categorySlug: "bouquets",
    price: 2499,
    compareAtPrice: 2999,
    shortDescription:
      "Twelve deep-red crochet roses in a hand-stitched ivory cone wrap.",
    description:
      "Our flagship bouquet, and the piece we're asked for most. Twelve roses, each coiled from a single long strip of yarn so the petals spiral outward the way a real rose opens. The stems are floral-wire wrapped in leaf-green yarn, bound together and set into an ivory cone worked in tight single crochet with a scalloped green edge. It takes roughly eighteen hours end to end. It will look exactly like this in ten years.",
    images: [],
    art: { kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "scarlet", label: "Scarlet Red", swatch: "#c92a43" },
      { id: "blush", label: "Blush Pink", swatch: "#ec8f9b" },
      { id: "ivory", label: "Ivory White", swatch: "#f3e8d7" },
      { id: "lilac", label: "Soft Lilac", swatch: "#8f7cc4" },
    ],
    materials: ["Premium acrylic yarn", "Floral wire stems", "Cotton-blend wrap"],
    dimensions: "Approx. 28 cm tall × 22 cm across",
    care: CARE_YARN,
    leadTimeDays: [5, 8],
    inStock: true,
    featured: true,
    bestseller: true,
    isNew: false,
    rating: 4.9,
    reviewCount: 128,
    tags: ["anniversary", "proposal", "gift", "roses"],
    wholesale: { minQty: 20, unitPrice: 1699 },
  },
  {
    slug: "ivory-cone-rose-bunch",
    name: "Ivory Cone Rose Bunch",
    categorySlug: "bouquets",
    price: 1899,
    shortDescription: "Nine roses in a cream cone with a green scalloped trim.",
    description:
      "A slightly smaller take on the Scarlet Dozen — nine roses instead of twelve, in the same ivory cone with its picot-edged green collar. The proportions make it sit neatly on a desk or bedside table rather than demanding a vase. A good first handmade bouquet.",
    images: [],
    art: { kind: "rose-bouquet", palette: ["#a81a33", "#6b1122", "#2f4a2a", "#f3e8d7"] },
    variants: [
      { id: "scarlet", label: "Scarlet Red", swatch: "#c92a43" },
      { id: "sunset", label: "Sunset Orange", swatch: "#d18d10" },
      { id: "ivory", label: "Ivory White", swatch: "#f3e8d7" },
    ],
    materials: ["Acrylic yarn", "Floral wire", "Cotton-blend wrap"],
    dimensions: "Approx. 24 cm tall × 18 cm across",
    care: CARE_YARN,
    leadTimeDays: [4, 7],
    inStock: true,
    featured: true,
    bestseller: false,
    isNew: false,
    rating: 4.8,
    reviewCount: 74,
    tags: ["gift", "roses", "desk"],
    wholesale: { minQty: 20, unitPrice: 1299 },
  },
  {
    slug: "lavender-field-bouquet",
    name: "Lavender Field Bouquet",
    categorySlug: "bouquets",
    price: 1699,
    shortDescription: "Seven lavender sprigs and eucalyptus leaves, kraft-wrapped.",
    description:
      "Bobble-stitch lavender sprigs in three shades of purple, gathered with slim eucalyptus leaves and tied in a kraft-brown wrap. Quieter than the roses — this is the one people buy for a reading nook or a bathroom shelf. The bobbles give it a surprisingly convincing texture up close.",
    images: [],
    art: { kind: "lavender", palette: ["#8f7cc4", "#6f5aa8", "#74995f", "#f3e8d7"] },
    variants: [
      { id: "lavender", label: "Classic Lavender", swatch: "#8f7cc4" },
      { id: "dusk", label: "Dusk Purple", swatch: "#6f5aa8" },
      { id: "wheat", label: "Dried Wheat", swatch: "#d6bd9c" },
    ],
    materials: ["Acrylic yarn", "Floral wire", "Kraft-tone cotton wrap"],
    dimensions: "Approx. 30 cm tall",
    care: CARE_YARN,
    leadTimeDays: [4, 7],
    inStock: true,
    featured: true,
    bestseller: false,
    isNew: true,
    rating: 4.9,
    reviewCount: 41,
    tags: ["lavender", "calm", "home"],
    wholesale: { minQty: 25, unitPrice: 1149 },
  },
  {
    slug: "mixed-garden-bouquet",
    name: "Mixed Garden Bouquet",
    categorySlug: "bouquets",
    price: 2799,
    shortDescription: "Roses, daisies, tulips and sunflowers in one arrangement.",
    description:
      "Everything we know how to make, in one bunch — two roses, three daisies, two tulips and a single sunflower as the focal point, with leaves filling the gaps. Because each flower uses a different stitch, this is the piece that best shows the range of the work. No two are arranged identically.",
    images: [],
    art: { kind: "rose-bouquet", palette: ["#de5a6c", "#eeb02f", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "garden", label: "Garden Mix", swatch: "#de5a6c" },
      { id: "sunset", label: "Sunset Mix", swatch: "#eeb02f" },
      { id: "pastel", label: "Pastel Mix", swatch: "#b3a5da" },
    ],
    materials: ["Acrylic yarn", "Floral wire", "Cotton-blend wrap"],
    dimensions: "Approx. 32 cm tall × 26 cm across",
    care: CARE_YARN,
    leadTimeDays: [7, 10],
    inStock: true,
    featured: false,
    bestseller: true,
    isNew: false,
    rating: 5,
    reviewCount: 36,
    tags: ["mixed", "statement", "gift"],
    wholesale: { minQty: 15, unitPrice: 1949 },
  },

  // -------------------------------------------------------------------------
  // Keychains
  // -------------------------------------------------------------------------
  {
    slug: "lavender-sprig-bag-charm",
    name: "Lavender Sprig Bag Charm",
    categorySlug: "keychains",
    price: 349,
    shortDescription: "Twin lavender sprigs with a leaf bow and lobster clasp.",
    description:
      "Two bobble-stitch lavender sprigs hanging from a green leaf bow, finished with a steel lobster clasp. It's the piece from our Instagram that gets the most messages. Light enough that you forget it's on your bag until someone stops you to ask where it's from.",
    images: [],
    art: { kind: "lavender", palette: ["#8f7cc4", "#6f5aa8", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "lavender", label: "Lavender", swatch: "#8f7cc4" },
      { id: "blush", label: "Blush", swatch: "#ec8f9b" },
      { id: "butter", label: "Butter Yellow", swatch: "#f6cf72" },
      { id: "sky", label: "Sky Blue", swatch: "#8ab4d8" },
    ],
    materials: ["Acrylic yarn", "Stainless lobster clasp", "Split ring"],
    dimensions: "Approx. 14 cm including clasp",
    care: CARE_YARN,
    leadTimeDays: [2, 4],
    inStock: true,
    featured: true,
    bestseller: true,
    isNew: false,
    rating: 4.9,
    reviewCount: 203,
    tags: ["keychain", "bag charm", "lavender", "under-500"],
    wholesale: { minQty: 50, unitPrice: 189 },
  },
  {
    slug: "mini-bouquet-keychain-sunflower",
    name: "Mini Bouquet Keychain — Sunflower",
    categorySlug: "keychains",
    price: 399,
    shortDescription: "A palm-sized sunflower bouquet with a tiny brown bow.",
    description:
      "A whole bouquet shrunk to fit in your palm: one sunflower with a textured brown centre, two leaves, and a cream paper-style wrap tied with a brown bow. Roughly three hours of fiddly, close work — the wrap alone has to be shaped around the stems while it's still on the hook.",
    images: [],
    art: { kind: "sunflower", palette: ["#eeb02f", "#d18d10", "#4e7540", "#f3e8d7"] },
    variants: [
      { id: "sunflower", label: "Sunflower", swatch: "#eeb02f" },
      { id: "daisy", label: "White Daisy", swatch: "#faf4e9" },
      { id: "tulip", label: "Pink Tulip", swatch: "#de5a6c" },
    ],
    materials: ["Acrylic yarn", "Stainless lobster clasp"],
    dimensions: "Approx. 11 cm tall",
    care: CARE_YARN,
    leadTimeDays: [2, 4],
    inStock: true,
    featured: true,
    bestseller: true,
    isNew: false,
    rating: 4.8,
    reviewCount: 167,
    tags: ["keychain", "sunflower", "mini", "under-500"],
    wholesale: { minQty: 50, unitPrice: 219 },
  },
  {
    slug: "mini-bouquet-keychain-trio",
    name: "Mini Bouquet Keychain — Set of 3",
    categorySlug: "keychains",
    price: 1049,
    compareAtPrice: 1197,
    shortDescription: "Sunflower, daisy and tulip mini bouquets. Save on the set.",
    description:
      "All three mini bouquets together — the sunflower in its cream wrap, the white daisy in kraft brown, and the pink tulip in white with a pink tie. Bought as a set they work out cheaper than three singles, which is why most people who order one eventually come back for these.",
    images: [],
    art: { kind: "daisy", palette: ["#faf4e9", "#eeb02f", "#4e7540", "#91633f"] },
    variants: [{ id: "set", label: "Complete set of 3", swatch: "#eeb02f" }],
    materials: ["Acrylic yarn", "Stainless lobster clasps"],
    dimensions: "Approx. 11 cm tall each",
    care: CARE_YARN,
    leadTimeDays: [4, 6],
    inStock: true,
    featured: false,
    bestseller: true,
    isNew: false,
    rating: 5,
    reviewCount: 58,
    tags: ["keychain", "set", "gift", "value"],
    wholesale: { minQty: 30, unitPrice: 659 },
  },
  {
    slug: "rosebud-keychain",
    name: "Single Rosebud Keychain",
    categorySlug: "keychains",
    price: 279,
    shortDescription: "One coiled rosebud on a short green stem.",
    description:
      "The simplest thing we make, and a good introduction to the work. A single spiral-coiled rosebud with two leaves and a clasp. We include one free with every bouquet order — this is for when you want a few more.",
    images: [],
    art: { kind: "rose-single", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "red", label: "Classic Red", swatch: "#c92a43" },
      { id: "blush", label: "Blush", swatch: "#ec8f9b" },
      { id: "ivory", label: "Ivory", swatch: "#f3e8d7" },
      { id: "black", label: "Midnight", swatch: "#33261f" },
    ],
    materials: ["Acrylic yarn", "Stainless lobster clasp"],
    dimensions: "Approx. 9 cm including clasp",
    care: CARE_YARN,
    leadTimeDays: [2, 3],
    inStock: true,
    featured: false,
    bestseller: false,
    isNew: false,
    rating: 4.7,
    reviewCount: 96,
    tags: ["keychain", "rose", "under-500", "favour"],
    wholesale: { minQty: 100, unitPrice: 139 },
  },

  // -------------------------------------------------------------------------
  // Hair accessories
  // -------------------------------------------------------------------------
  {
    slug: "sunflower-hair-clip",
    name: "Sunflower Hair Clip",
    categorySlug: "hair-accessories",
    price: 449,
    shortDescription: "Puff-stitch sunflower on a smooth French barrette.",
    description:
      "Six puff-stitch petals in marigold yellow around a dense brown centre, sewn onto a polished French barrette that won't catch on hair. The puff stitch is what gives the petals their rounded, almost three-dimensional lift — flat crochet petals never look right on a sunflower.",
    images: [],
    art: { kind: "sunflower", palette: ["#eeb02f", "#d18d10", "#734d31", "#faf4e9"] },
    variants: [
      { id: "marigold", label: "Marigold", swatch: "#eeb02f" },
      { id: "cream", label: "Cream Daisy", swatch: "#faf4e9" },
      { id: "rust", label: "Rust", swatch: "#b3835c" },
    ],
    materials: ["Acrylic yarn", "Nickel-free French barrette"],
    dimensions: "Flower approx. 8 cm across",
    care: CARE_YARN,
    leadTimeDays: [2, 4],
    inStock: true,
    featured: true,
    bestseller: true,
    isNew: false,
    rating: 4.9,
    reviewCount: 184,
    tags: ["hair", "sunflower", "clip", "under-500"],
    wholesale: { minQty: 50, unitPrice: 239 },
  },
  {
    slug: "daisy-hair-pin-pair",
    name: "Daisy Hair Pin — Pair",
    categorySlug: "hair-accessories",
    price: 329,
    shortDescription: "Two small white daisies on slim gold bobby pins.",
    description:
      "Two miniature daisies with yellow centres, mounted on slim gold-tone bobby pins. Small enough to tuck into a braid without announcing themselves. These sell out fastest in wedding season.",
    images: [],
    art: { kind: "daisy", palette: ["#faf4e9", "#eeb02f", "#74995f", "#f3e8d7"] },
    variants: [
      { id: "white", label: "White", swatch: "#faf4e9" },
      { id: "blush", label: "Blush", swatch: "#ec8f9b" },
      { id: "lilac", label: "Lilac", swatch: "#b3a5da" },
    ],
    materials: ["Cotton-blend yarn", "Gold-tone bobby pins"],
    dimensions: "Each flower approx. 4 cm across",
    care: CARE_YARN,
    leadTimeDays: [2, 3],
    inStock: true,
    featured: false,
    bestseller: false,
    isNew: true,
    rating: 4.8,
    reviewCount: 62,
    tags: ["hair", "daisy", "wedding", "under-500"],
    wholesale: { minQty: 60, unitPrice: 169 },
  },
  {
    slug: "rose-scrunchie",
    name: "Rose Scrunchie",
    categorySlug: "hair-accessories",
    price: 399,
    shortDescription: "A soft crochet scrunchie with a rosebud on the seam.",
    description:
      "Worked around a good-quality elastic so it keeps its stretch, with a single rosebud stitched where the ends meet. Softer on hair than fabric scrunchies and, unlike them, it can be re-blocked back into shape if it ever flattens.",
    images: [],
    art: { kind: "rose-single", palette: ["#ec8f9b", "#c92a43", "#74995f", "#faf4e9"] },
    variants: [
      { id: "blush", label: "Blush", swatch: "#ec8f9b" },
      { id: "cream", label: "Cream", swatch: "#f3e8d7" },
      { id: "sage", label: "Sage", swatch: "#a3bf95" },
      { id: "charcoal", label: "Charcoal", swatch: "#4a3b31" },
    ],
    materials: ["Cotton-blend yarn", "Covered elastic"],
    dimensions: "Fits most — approx. 9 cm relaxed diameter",
    care: CARE_WASHABLE,
    leadTimeDays: [2, 4],
    inStock: true,
    featured: false,
    bestseller: true,
    isNew: false,
    rating: 4.7,
    reviewCount: 141,
    tags: ["hair", "scrunchie", "everyday", "under-500"],
    wholesale: { minQty: 60, unitPrice: 199 },
  },

  // -------------------------------------------------------------------------
  // Home & living
  // -------------------------------------------------------------------------
  {
    slug: "rose-border-table-mat",
    name: "Rose Border Table Mat",
    categorySlug: "home-living",
    price: 1599,
    shortDescription: "A round cream doily edged in green with twelve red roses.",
    description:
      "Worked in the round from a single centre stitch outwards, so the twelve spokes radiate evenly — the geometry is the hard part, and it only comes out right if the increases land in exactly the right place every round. Finished with a dark green picot edge and twelve small roses spaced around the rim. Roughly twenty-two hours of work.",
    images: [],
    art: { kind: "doily", palette: ["#f3e8d7", "#d6bd9c", "#2f4a2a", "#c92a43"] },
    variants: [
      { id: "cream-red", label: "Cream & Red", swatch: "#c92a43" },
      { id: "cream-blue", label: "Cream & Blue", swatch: "#5b7fa8" },
      { id: "plain", label: "Plain Cream", swatch: "#f3e8d7" },
    ],
    materials: ["Mercerised cotton yarn"],
    dimensions: "Approx. 42 cm diameter",
    care: CARE_WASHABLE,
    leadTimeDays: [8, 12],
    inStock: true,
    featured: true,
    bestseller: false,
    isNew: false,
    rating: 5,
    reviewCount: 47,
    tags: ["home", "table mat", "doily", "heirloom"],
    wholesale: { minQty: 15, unitPrice: 1099 },
  },
  {
    slug: "granny-square-coaster-set",
    name: "Granny Square Coaster Set of 6",
    categorySlug: "home-living",
    price: 899,
    shortDescription: "Six thick cotton coasters in warm autumn tones.",
    description:
      "Six classic granny squares in a warm palette, worked double-thick so they actually absorb a ring of condensation instead of letting it through. Cotton yarn, so they go in the machine when they need to.",
    images: [],
    art: { kind: "granny-square", palette: ["#b3835c", "#c92a43", "#4e7540", "#f3e8d7"] },
    variants: [
      { id: "autumn", label: "Autumn", swatch: "#b3835c" },
      { id: "garden", label: "Garden Green", swatch: "#4e7540" },
      { id: "neutral", label: "Neutral", swatch: "#d6bd9c" },
    ],
    materials: ["100% cotton yarn"],
    dimensions: "Each approx. 10 × 10 cm",
    care: CARE_WASHABLE,
    leadTimeDays: [5, 8],
    inStock: true,
    featured: false,
    bestseller: true,
    isNew: false,
    rating: 4.8,
    reviewCount: 88,
    tags: ["home", "coasters", "cotton", "set"],
    wholesale: { minQty: 30, unitPrice: 549 },
  },
  {
    slug: "potted-rose-arrangement",
    name: "Potted Rose Arrangement",
    categorySlug: "home-living",
    price: 1299,
    shortDescription: "Five roses in a crochet-covered pot that stands on its own.",
    description:
      "Five roses set into a weighted, crochet-covered pot so the whole thing stands upright on a shelf without a vase. The base is filled with fine sand under the stuffing — it's the only way to stop a yarn pot from being top-heavy.",
    images: [],
    art: { kind: "potted", palette: ["#c92a43", "#8a152a", "#4e7540", "#b3835c"] },
    variants: [
      { id: "red", label: "Red Roses", swatch: "#c92a43" },
      { id: "blush", label: "Blush Roses", swatch: "#ec8f9b" },
      { id: "lavender", label: "Lavender", swatch: "#8f7cc4" },
    ],
    materials: ["Acrylic yarn", "Floral wire", "Weighted base"],
    dimensions: "Approx. 22 cm tall × 12 cm pot",
    care: CARE_YARN,
    leadTimeDays: [6, 9],
    inStock: true,
    featured: true,
    bestseller: false,
    isNew: true,
    rating: 4.9,
    reviewCount: 33,
    tags: ["home", "desk", "potted", "gift"],
    wholesale: { minQty: 20, unitPrice: 869 },
  },

  // -------------------------------------------------------------------------
  // Wearables
  // -------------------------------------------------------------------------
  {
    slug: "chestnut-cream-striped-scarf",
    name: "Chestnut & Cream Striped Scarf",
    categorySlug: "wearables",
    price: 2199,
    shortDescription: "A long ribbed scarf in alternating chestnut and cream bands.",
    description:
      "Worked in half-double crochet through the back loop only, which gives the fabric its fine horizontal ribbing and a surprising amount of drape for crochet. Chestnut brown and undyed cream in wide alternating bands. Around forty hours on the hook, which is why we make very few of these each season.",
    images: [],
    art: { kind: "stripes", palette: ["#91633f", "#faf4e9", "#b3835c", "#f3e8d7"] },
    variants: [
      { id: "chestnut", label: "Chestnut & Cream", swatch: "#91633f" },
      { id: "charcoal", label: "Charcoal & Cream", swatch: "#4a3b31" },
      { id: "forest", label: "Forest & Cream", swatch: "#2f4a2a" },
    ],
    materials: ["Acrylic-wool blend yarn"],
    dimensions: "Approx. 175 cm × 22 cm",
    care: CARE_WASHABLE,
    leadTimeDays: [10, 14],
    inStock: true,
    featured: true,
    bestseller: false,
    isNew: false,
    rating: 5,
    reviewCount: 29,
    tags: ["scarf", "winter", "handmade", "statement"],
    wholesale: { minQty: 10, unitPrice: 1599 },
  },
  {
    slug: "ribbed-wrist-warmers",
    name: "Ribbed Wrist Warmers",
    categorySlug: "wearables",
    price: 749,
    shortDescription: "Fingerless warmers with a thumb gusset, in soft merino blend.",
    description:
      "Snug through the wrist with a proper thumb gusset rather than a slit, so they stay put while you type or hold a cup. Merino-blend yarn — warm without the itch of pure wool.",
    images: [],
    art: { kind: "stripes", palette: ["#4a3b31", "#d6bd9c", "#8a7a6d", "#f3e8d7"] },
    variants: [
      { id: "oat", label: "Oat", swatch: "#d6bd9c" },
      { id: "charcoal", label: "Charcoal", swatch: "#4a3b31" },
      { id: "rose", label: "Dusty Rose", swatch: "#ec8f9b" },
    ],
    materials: ["Merino-acrylic blend yarn"],
    dimensions: "Approx. 19 cm long — fits most adults",
    care: CARE_WASHABLE,
    leadTimeDays: [5, 8],
    inStock: true,
    featured: false,
    bestseller: false,
    isNew: true,
    rating: 4.7,
    reviewCount: 44,
    tags: ["winter", "wearable", "gift"],
    wholesale: { minQty: 25, unitPrice: 489 },
  },

  // -------------------------------------------------------------------------
  // Single stems
  // -------------------------------------------------------------------------
  {
    slug: "single-rose-stem",
    name: "Single Rose Stem",
    categorySlug: "single-stems",
    price: 249,
    shortDescription: "One rose on a wired stem. Build your own bunch.",
    description:
      "A single spiral-coiled rose on a leaf-wrapped floral wire stem, bendable so it sits how you want it in a vase. Priced so you can buy eleven and make your own bouquet — or one, with a note, which is honestly the nicer gesture.",
    images: [],
    art: { kind: "rose-single", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "red", label: "Red", swatch: "#c92a43" },
      { id: "blush", label: "Blush", swatch: "#ec8f9b" },
      { id: "ivory", label: "Ivory", swatch: "#f3e8d7" },
      { id: "lilac", label: "Lilac", swatch: "#8f7cc4" },
      { id: "marigold", label: "Marigold", swatch: "#eeb02f" },
    ],
    materials: ["Acrylic yarn", "Floral wire stem"],
    dimensions: "Approx. 30 cm stem, 7 cm bloom",
    care: CARE_YARN,
    leadTimeDays: [2, 4],
    inStock: true,
    featured: false,
    bestseller: true,
    isNew: false,
    rating: 4.8,
    reviewCount: 219,
    tags: ["stem", "rose", "build-your-own", "under-500"],
    wholesale: { minQty: 100, unitPrice: 129 },
  },
  {
    slug: "single-tulip-stem",
    name: "Single Tulip Stem",
    categorySlug: "single-stems",
    price: 269,
    shortDescription: "A closed tulip bloom in ribbed stitch on a long stem.",
    description:
      "The tulip is worked in a tight ribbed spiral so the bloom stays closed and cup-shaped, with one broad leaf sweeping up the stem. Ribbing is what makes it read as a tulip rather than a generic bud — it's the detail we spent longest getting right.",
    images: [],
    art: { kind: "tulip", palette: ["#de5a6c", "#a81a33", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "pink", label: "Pink", swatch: "#de5a6c" },
      { id: "red", label: "Red", swatch: "#c92a43" },
      { id: "butter", label: "Butter", swatch: "#f6cf72" },
      { id: "white", label: "White", swatch: "#faf4e9" },
    ],
    materials: ["Acrylic yarn", "Floral wire stem"],
    dimensions: "Approx. 32 cm stem, 6 cm bloom",
    care: CARE_YARN,
    leadTimeDays: [2, 4],
    inStock: true,
    featured: true,
    bestseller: false,
    isNew: false,
    rating: 4.9,
    reviewCount: 87,
    tags: ["stem", "tulip", "spring", "under-500"],
    wholesale: { minQty: 100, unitPrice: 149 },
  },
  {
    slug: "single-sunflower-stem",
    name: "Single Sunflower Stem",
    categorySlug: "single-stems",
    price: 319,
    shortDescription: "A large puff-petal sunflower with a textured centre.",
    description:
      "The biggest single bloom we make — twelve puff-stitch petals around a densely-worked brown centre with a raised bobble texture. It holds its own alone in a narrow vase.",
    images: [],
    art: { kind: "sunflower", palette: ["#eeb02f", "#d18d10", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "classic", label: "Classic Yellow", swatch: "#eeb02f" },
      { id: "rust", label: "Rust", swatch: "#b3835c" },
    ],
    materials: ["Acrylic yarn", "Floral wire stem"],
    dimensions: "Approx. 34 cm stem, 11 cm bloom",
    care: CARE_YARN,
    leadTimeDays: [3, 5],
    inStock: true,
    featured: false,
    bestseller: false,
    isNew: false,
    rating: 4.9,
    reviewCount: 71,
    tags: ["stem", "sunflower", "statement", "under-500"],
    wholesale: { minQty: 80, unitPrice: 179 },
  },
  {
    slug: "eucalyptus-leaf-sprig",
    name: "Eucalyptus Leaf Sprig",
    categorySlug: "single-stems",
    price: 199,
    shortDescription: "A filler sprig of nine soft green leaves.",
    description:
      "Not a flower — a filler. Nine sage-green leaves alternating up a wired stem, meant to go between blooms and give an arrangement some air. Most bouquets need two or three of these to stop looking crowded.",
    images: [],
    art: { kind: "leafy-sprig", palette: ["#74995f", "#4e7540", "#a3bf95", "#faf4e9"] },
    variants: [
      { id: "sage", label: "Sage", swatch: "#a3bf95" },
      { id: "forest", label: "Forest", swatch: "#2f4a2a" },
    ],
    materials: ["Acrylic yarn", "Floral wire stem"],
    dimensions: "Approx. 28 cm",
    care: CARE_YARN,
    leadTimeDays: [2, 3],
    inStock: true,
    featured: false,
    bestseller: false,
    isNew: false,
    rating: 4.6,
    reviewCount: 52,
    tags: ["stem", "filler", "greenery", "under-500"],
    wholesale: { minQty: 100, unitPrice: 109 },
  },
  {
    slug: "heart-bloom-keepsake",
    name: "Heart Bloom Keepsake",
    categorySlug: "single-stems",
    price: 549,
    shortDescription: "A padded heart with a rose at its centre, on a hanging loop.",
    description:
      "A lightly-stuffed heart with a small rose worked into the centre and a loop for hanging — on a mirror, a car rear-view, a nursery door. We started making these for Valentine's and never stopped.",
    images: [],
    art: { kind: "heart", palette: ["#de5a6c", "#a81a33", "#4e7540", "#faf4e9"] },
    variants: [
      { id: "red", label: "Red", swatch: "#c92a43" },
      { id: "blush", label: "Blush", swatch: "#ec8f9b" },
      { id: "ivory", label: "Ivory", swatch: "#f3e8d7" },
    ],
    materials: ["Acrylic yarn", "Hypoallergenic fill"],
    dimensions: "Approx. 10 × 9 cm",
    care: CARE_YARN,
    leadTimeDays: [3, 5],
    inStock: true,
    featured: false,
    bestseller: false,
    isNew: true,
    rating: 4.8,
    reviewCount: 64,
    tags: ["keepsake", "valentine", "gift", "under-500"],
    wholesale: { minQty: 50, unitPrice: 319 },
  },
];

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

export const productBySlug = new Map(products.map((product) => [product.slug, product]));

export function getProduct(slug: string): Product | undefined {
  return productBySlug.get(slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((product) => product.categorySlug === categorySlug);
}

export function getFeaturedProducts(limit = 6): Product[] {
  return products.filter((product) => product.featured).slice(0, limit);
}

export function getBestsellers(limit = 8): Product[] {
  return products.filter((product) => product.bestseller).slice(0, limit);
}

export function getNewArrivals(limit = 4): Product[] {
  return products.filter((product) => product.isNew).slice(0, limit);
}

/** Same category first, then anything sharing a tag, then bestsellers. */
export function getRelatedProducts(slug: string, limit = 4): Product[] {
  const product = getProduct(slug);
  if (!product) return getBestsellers(limit);

  const scored = products
    .filter((candidate) => candidate.slug !== slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.categorySlug === product.categorySlug) score += 10;
      score += candidate.tags.filter((tag) => product.tags.includes(tag)).length * 3;
      if (candidate.bestseller) score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((entry) => entry.candidate);
}

export const priceBounds = products.reduce(
  (acc, product) => ({
    min: Math.min(acc.min, product.price),
    max: Math.max(acc.max, product.price),
  }),
  { min: Infinity, max: 0 },
);

export const allTags = [...new Set(products.flatMap((product) => product.tags))].sort();
