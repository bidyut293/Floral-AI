import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { CrochetArt } from "@/components/art/CrochetArt";
import { InstagramIcon } from "@/components/ui/icons";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import type { ProductArt } from "@/types/catalog";

/**
 * Instagram teaser.
 *
 * These are procedural tiles rather than embedded posts — pulling live posts
 * needs a Basic Display API token, and an unauthenticated embed would ship a
 * third-party script on every page load. Swap in real thumbnails under
 * `public/instagram/` when you're ready.
 */
const TILES: { art: ProductArt; caption: string }[] = [
  {
    art: { kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    caption: "A dozen roses, mid-assembly",
  },
  {
    art: { kind: "lavender", palette: ["#8f7cc4", "#6f5aa8", "#4e7540", "#f3e8d7"] },
    caption: "Lavender charms, fresh off the hook",
  },
  {
    art: { kind: "sunflower", palette: ["#eeb02f", "#d18d10", "#4e7540", "#faf4e9"] },
    caption: "Puff-stitch petals in progress",
  },
  {
    art: { kind: "doily", palette: ["#f3e8d7", "#d6bd9c", "#2f4a2a", "#c92a43"] },
    caption: "Table mat, blocked overnight",
  },
  {
    art: { kind: "stripes", palette: ["#91633f", "#faf4e9", "#b3835c", "#f3e8d7"] },
    caption: "Forty hours of scarf",
  },
  {
    art: { kind: "tulip", palette: ["#de5a6c", "#a81a33", "#4e7540", "#faf4e9"] },
    caption: "Ribbed tulips for spring",
  },
];

export function InstagramStrip() {
  return (
    <section className="container-page py-24 lg:py-32">
      <Reveal className="flex flex-col items-center text-center">
        <a
          href={siteConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2.5 rounded-full border border-border-soft bg-cream-100 px-5 py-2.5 transition-all duration-500 hover:border-rose-300 hover:bg-rose-50"
        >
          <InstagramIcon className="size-4 text-rose-500" />
          <span className="text-sm font-medium text-ink-700">
            {siteConfig.social.instagramHandle}
          </span>
          <ArrowUpRight
            className="size-3.5 text-ink-400 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>

        <h2 className="mt-6 font-display text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-tight tracking-[-0.03em] text-ink-900">
          Behind the hook, daily
        </h2>
        <p className="mt-3 max-w-md text-[15px] text-ink-500">
          Work in progress, new colours, and the occasional pile of yarn that got away from us.
        </p>
      </Reveal>

      <RevealGroup className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" stagger={0.06}>
        {TILES.map((tile, index) => (
          <RevealItem key={index}>
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-square overflow-hidden rounded-xl bg-cream-200"
              aria-label={`${tile.caption} — view on Instagram`}
            >
              <CrochetArt
                art={tile.art}
                seed={`ig-${index}`}
                className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center bg-ink-900/0 opacity-0 transition-all duration-500 group-hover:bg-ink-900/45 group-hover:opacity-100"
              >
                <InstagramIcon className="size-6 text-cream-50" />
              </span>
            </a>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
