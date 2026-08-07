import { ArrowRight, BadgeIndianRupee, Boxes, Palette, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { TextReveal } from "@/components/motion/TextReveal";
import { CrochetArt } from "@/components/art/CrochetArt";
import { Parallax } from "@/components/motion/Parallax";

const PERKS = [
  { icon: BadgeIndianRupee, title: "Up to 40% off", body: "Tiered pricing that improves with volume." },
  { icon: Palette, title: "Custom colours", body: "Matched to your brand or event palette." },
  { icon: Boxes, title: "From 10 units", body: "Low minimums — no pallet-sized commitments." },
  { icon: Truck, title: "Pan-India shipping", body: "Plus international freight on request." },
];

export function WholesaleCta() {
  return (
    <section className="container-page py-24 lg:py-32">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink-800 text-cream-100">
        {/* Decorative art bleeding off the right edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-1/2 hidden w-[420px] -translate-y-1/2 opacity-25 lg:block"
        >
          <Parallax speed={0.18}>
            <CrochetArt
              art={{ kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#f3e8d7"] }}
              seed="wholesale-cta"
              className="w-full"
            />
          </Parallax>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(201,42,67,0.22),transparent_58%)]"
        />

        <div className="relative grid gap-12 p-8 sm:p-12 lg:grid-cols-[1.15fr_1fr] lg:p-16">
          <div>
            <Reveal direction="none">
              <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-300">
                <span className="h-px w-7 bg-rose-400" aria-hidden="true" />
                Wholesale & bulk
              </p>
            </Reveal>

            <TextReveal
              text="Stocking a store, or gifting a whole office?"
              delay={0.1}
              className="mt-4 font-display text-[clamp(1.9rem,4vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-cream-50"
            />

            <Reveal delay={0.2}>
              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-cream-200/75">
                We supply boutiques, wedding planners, cafés and corporate gifting teams across
                India. Tell us roughly what you need and we&rsquo;ll come back within two working
                days with a quote, a lead time and — if you want one — a sample.
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/wholesale" size="lg" className="w-full sm:w-auto">
                  Request a quote
                  <ArrowRight
                    className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-1"
                    aria-hidden="true"
                  />
                </ButtonLink>
                <ButtonLink
                  href="/contact"
                  variant="ghost"
                  size="lg"
                  className="w-full text-cream-100 hover:bg-cream-200/10 sm:w-auto"
                >
                  Talk to us first
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <RevealGroup className="grid gap-4 sm:grid-cols-2" stagger={0.09} delay={0.15}>
            {PERKS.map((perk) => (
              <RevealItem
                key={perk.title}
                className="rounded-2xl border border-cream-200/10 bg-cream-200/5 p-5 backdrop-blur-sm transition-colors duration-500 hover:border-rose-400/40 hover:bg-cream-200/10"
              >
                <perk.icon className="size-5 text-rose-300" aria-hidden="true" />
                <p className="mt-3 font-display text-lg text-cream-50">{perk.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-cream-200/65">{perk.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
