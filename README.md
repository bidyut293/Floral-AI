# Floral AI

Storefront for a handmade crochet studio — retail checkout for buyers, wholesale
enquiries for stockists, and a "how we make it" section for the craft itself.

Built with **Next.js 16** (App Router, Turbopack), **React 19**, **Tailwind CSS 4**,
**Motion 13**, **Supabase** and **Zod 4**.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

The site runs with **no environment variables at all**. Browsing, the cart and the
full checkout flow all work out of the box — accounts and order persistence
switch on once Supabase is connected.

```bash
npm run build        # production build
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
```

---

## Environment

Copy `.env.example` to `.env.local` and fill in what you need.

| Variable | Required | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | for deploy | Canonical URLs, sitemap, OAuth redirects |
| `NEXT_PUBLIC_SUPABASE_URL` | for accounts | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | for accounts | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | for guest orders | Server-only. Writes orders that have no signed-in user |
| `NEXT_PUBLIC_PAYMENTS_MODE` | no | `mock` (default) or `live` |

Run **both** migrations in `supabase/migrations/` in order — `0001_init.sql`
then `0002_applications.sql`.

Anything unset degrades to a clearly-labelled demo mode rather than throwing —
`src/lib/env.ts` is the single place that decides this.

### Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run `supabase/migrations/0001_init.sql`.
3. Put the project URL and anon key in `.env.local`.
4. Restart the dev server.

That migration creates the schema **and** the row-level security policies. Every
table denies by default and opts specific actions back in — customers can only
ever read their own orders, and the public forms are insert-only.

---

## Payments

Checkout defaults to `NEXT_PUBLIC_PAYMENTS_MODE=mock`, which is what you want for
development: all five methods (UPI, card, net banking, wallet, COD) run the
complete flow — validation, server-side re-pricing, order creation, confirmation
screen — without any gateway credentials, and **no card details are collected**.

Two things worth knowing:

- A total ending in `.99` always simulates a **declined** payment, so the failure
  path is reachable deterministically.
- Orders placed this way are flagged `is_demo = true` in the database so real
  reporting can exclude them.

To go live, replace `authorisePayment()` in `src/lib/actions/orders.ts` with a real
Razorpay/Stripe order + webhook. Nothing around it needs to change.

> **Prices are never trusted from the client.** The browser submits slugs and
> quantities; `repriceCart()` recomputes every line, variant surcharge and the
> shipping threshold on the server.

---

## Project structure

```
src/
├─ app/                      # routes (App Router)
│  ├─ shop/[category]/       # category listings
│  ├─ product/[slug]/        # product detail
│  ├─ checkout/              # multi-step checkout
│  ├─ account/               # protected: profile + order history
│  ├─ auth/callback/         # OAuth / email confirmation landing
│  ├─ og/                    # dynamic Open Graph images
│  └─ sitemap.ts, robots.ts, manifest.ts
├─ components/
│  ├─ art/                   # procedural SVG product illustrations
│  ├─ motion/                # reveal, parallax, magnetic, marquee, cursor…
│  ├─ layout/                # navbar, footer, cart drawer
│  ├─ shop/ checkout/ auth/ forms/
│  └─ ui/                    # button, fields, section heading
├─ lib/
│  ├─ actions/               # server actions (auth, orders, marketing)
│  ├─ data/                  # catalogue: categories, products, process
│  ├─ supabase/              # browser / server / admin clients + middleware
│  ├─ pricing.ts             # cart maths shared by client AND server
│  ├─ validation.ts          # Zod schemas for every form
│  ├─ errors.ts              # error → human message mapping
│  └─ seo.ts                 # metadata + JSON-LD builders
└─ types/                    # catalog + database types
supabase/migrations/         # schema + RLS
```

### Where the catalogue lives

Products are in **`src/lib/data/products.ts`**, not in Postgres. They change at
the speed of deploys, render statically, and need no round-trip for SEO. The
database owns what's genuinely dynamic and user-owned: profiles, orders,
enquiries, reviews.

Order line items store a *snapshot* of the product (name, price, image) at
purchase time — a historical order must not change when a price does.

---

## Product images

There's no photography yet, so every product renders a **procedural SVG
illustration** — see `src/components/art/CrochetArt.tsx`. Each one is drawn
deterministically from the product slug, with a fractal-noise displacement
filter that gives the shapes a hand-worked wobble.

To switch a product to real photos:

1. Drop the files in `public/products/`.
2. List them in that product's `images: []` array.

`<ProductImage>` picks photos over illustrations automatically — no call site
changes needed.

## Process videos

`src/lib/data/process.ts` has six steps with `src: null`. Each renders an
animated stitch loop over its illustration instead of a dead play button. Drop
MP4/WebM files into `public/media/` and set `src` to switch a step to real
footage.

---

## Animation

All motion is centralised in `src/components/motion/`:

| Component | What it does |
| --- | --- |
| `SmoothScroll` | Lenis smooth scrolling, wired to the rAF loop |
| `Reveal` / `RevealGroup` | Scroll-triggered entrances with stagger |
| `TextReveal` | Words rise out of a clipping mask |
| `Parallax` / `HorizontalScroll` | Scroll-linked depth and pinned sections |
| `Magnetic` / `TiltCard` | Cursor attraction and 3D tilt |
| `Marquee` | Seamless infinite ticker |
| `CustomCursor`, `ScrollProgress`, `AnimatedCounter` | Ambient detail |

**Every one of them respects `prefers-reduced-motion`** and returns a static
equivalent — including Lenis, which disables scroll hijacking entirely. There's
a matching CSS fallback in `globals.css`.

---

## SEO

- Per-page metadata with canonical URLs via `buildMetadata()`
- JSON-LD: Organization, WebSite, Product, BreadcrumbList, ItemList, FAQPage, HowTo
- Dynamic OG images at `/og?title=…`
- `sitemap.xml` covering all 21 products and 6 categories, plus `robots.txt`
- Semantic headings, real `alt` text, and a skip link

## Accessibility

Keyboard-navigable throughout with a visible focus ring, `aria-live` on cart
and validation messages, labelled form controls, focus moved into modals, and
body-scroll locking behind overlays. Split-text headlines keep the whole string
in a visually-hidden element so screen readers don't read them letter by letter.

---

## Feature notes

### Offers bar
`src/lib/data/promotions.ts` drives the rotating bar above the header. Add or
remove entries there; anything with a past `expiresAt` disappears on its own.
Dismissal is remembered per *set of offers*, so closing it hides it for good but
publishing a new offer brings it back.

### Search by photo
Upload any image on `/shop` (camera button in the search field) and we rank
products by perceptual colour similarity. The image is quantised on a canvas and
converted to CIE L\*a\*b\*, then matched against each product's artwork palette
(weighted 0.72) and its available variants (0.28) — see `src/lib/visual-search.ts`.

This is **colour matching, not object recognition**, and the UI says so. The
photo is read in the browser and never uploaded.

### Virtual try-on
`/try-on`, or the button on any product page. Upload a photo or use the camera,
and the piece is composited onto you.

- Face detection uses MediaPipe FaceLandmarker, dynamically imported and loaded
  from a CDN on first use. **Every failure path falls back to manual placement** —
  offline, CDN blocked, no face found, unsupported browser.
- Placement is derived from category in `src/lib/tryon/placement.ts` (hair clips
  by the hairline, scarves at the neck, bouquets held at chest height), with
  per-product overrides. Adding a product needs no try-on data.
- The overlay is the product's artwork rendered in `cutout` mode — transparent
  background, no stem or wrap. See the `cutout` prop on `CrochetArt`.
- The photo never leaves the device; "Save this look" composites locally.

### Watch
`/watch` embeds crochet videos **by other creators**, each credited with a link
to their channel, and the page states plainly that they aren't ours. Every ID was
verified against YouTube's oEmbed endpoint. Embeds are lazy — a thumbnail until
clicked, then `youtube-nocookie` — so no YouTube JS or cookies load for visitors
who don't press play.

Replace with your own footage by editing `src/lib/data/watch.ts`, or fill in the
`src` fields in `src/lib/data/process.ts` for the studio films.

### Join & learn
`/join` handles both "work with us" (freelance makers, workshop assistants,
packing, content) and "learn with us" (four workshops). Roles and workshops live
in `src/lib/data/join.ts`; applications go to the `applications` table created by
`supabase/migrations/0002_applications.sql`.

---

## Notes for whoever picks this up next

- `src/lib/pricing.ts` has **no** `"use client"` directive on purpose — the
  checkout action imports it, and a client-only module can't be called from the
  server.
- The checkout steps are hidden with `display: none`, never unmounted. An
  unmounted input contributes nothing to `FormData`.
- Failed form submissions echo the submitted values back so React's post-action
  form reset doesn't wipe what the customer typed (`echoValues()` in
  `lib/errors.ts`). Passwords are deliberately excluded.
- `CrochetArt` rounds all coordinates to 2dp — `Math.cos`/`Math.sin` can differ
  in the last digit between the SSR and browser engines, which React reports as
  a hydration mismatch.
- The announcement bar renders client-side only (it reads localStorage to know
  if it was dismissed). That's deliberate — rendering it on the server would
  guarantee a hydration mismatch.
- Visual search scores use an exponential falloff, not a linear one. A linear
  map saturated every product at "100% match", which looked confident and told
  the customer nothing.
- Face detection in the try-on studio must never be load-bearing. It's wrapped
  so that every failure resolves to `null` and the UI switches to manual
  placement.

---

## Contact

- Instagram — [@floral.ai_ps](https://www.instagram.com/floral.ai_ps/)
- Email — ikkabs293@gmail.com
