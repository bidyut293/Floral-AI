"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "motion/react";
import { ArrowRight, Star } from "lucide-react";
import { CrochetArt } from "@/components/art/CrochetArt";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { TextRevealMixed } from "@/components/motion/TextReveal";

/** Floating art tiles arranged around the headline. */
const FLOATERS = [
  {
    art: { kind: "rose-bouquet" as const, palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] as [string, string, string, string] },
    className: "left-[2%] top-[14%] w-[132px] md:w-[186px]",
    depth: 0.5,
    rotate: -7,
    delay: 0.15,
  },
  {
    art: { kind: "lavender" as const, palette: ["#8f7cc4", "#6f5aa8", "#4e7540", "#f3e8d7"] as [string, string, string, string] },
    className: "right-[3%] top-[8%] w-[108px] md:w-[152px]",
    depth: 0.85,
    rotate: 8,
    delay: 0.3,
  },
  {
    art: { kind: "sunflower" as const, palette: ["#eeb02f", "#d18d10", "#4e7540", "#faf4e9"] as [string, string, string, string] },
    className: "right-[9%] bottom-[10%] w-[122px] md:w-[168px]",
    depth: 0.35,
    rotate: 5,
    delay: 0.45,
  },
  {
    art: { kind: "doily" as const, palette: ["#f3e8d7", "#d6bd9c", "#2f4a2a", "#c92a43"] as [string, string, string, string] },
    className: "left-[7%] bottom-[8%] w-[112px] md:w-[156px]",
    depth: 0.65,
    rotate: -5,
    delay: 0.6,
  },
];

function Floater({
  art,
  className,
  depth,
  rotate,
  delay,
  progress,
}: (typeof FLOATERS)[number] & { progress: ReturnType<typeof useSpring> }) {
  // Each tile drifts at its own rate, which is what sells the depth.
  const y = useTransform(progress, [0, 1], [0, -260 * depth]);
  const scale = useTransform(progress, [0, 1], [1, 1 + depth * 0.16]);
  const scrollOpacity = useTransform(progress, [0, 0.75], [1, 0]);

  // Two layers on purpose: the outer element is driven by scroll MotionValues,
  // the inner one by the entrance animation. Driving the same property from
  // both `style` and `initial/animate` makes the SSR and client markup
  // disagree, which React reports as a hydration mismatch.
  return (
    <motion.div
      style={{ y, scale, opacity: scrollOpacity, rotate }}
      className={`absolute hidden overflow-hidden rounded-2xl shadow-[var(--shadow-float)] ring-1 ring-ink-800/5 sm:block ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.82, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="animate-float-slow" style={{ animationDelay: `${delay}s` }}>
          <CrochetArt art={art} seed={`hero-${art.kind}`} className="w-full" />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.35 });

  const contentY = useTransform(smooth, [0, 1], [0, 120]);
  const contentOpacity = useTransform(smooth, [0, 0.6], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[calc(100dvh-var(--header-h,72px))] items-center overflow-hidden py-20"
      aria-labelledby="hero-heading"
    >
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(201,42,67,0.10),transparent_66%)] blur-2xl" />
        <div className="absolute bottom-0 right-[12%] h-[420px] w-[520px] rounded-full bg-[radial-gradient(ellipse,rgba(78,117,64,0.10),transparent_66%)] blur-2xl" />
        <div className="absolute bottom-[18%] left-[8%] h-[360px] w-[420px] rounded-full bg-[radial-gradient(ellipse,rgba(238,176,47,0.09),transparent_66%)] blur-2xl" />
      </div>

      {!prefersReduced &&
        FLOATERS.map((floater) => (
          <Floater key={floater.className} {...floater} progress={smooth} />
        ))}

      <motion.div
        style={prefersReduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="container-page relative z-10 text-center"
      >
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-50/60 px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="flex items-center gap-0.5" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="size-3 fill-marigold-400 text-marigold-400" />
            ))}
          </span>
          <span className="text-xs font-medium text-ink-700">
            Loved by 1,200+ customers across India
          </span>
        </motion.div>

        <TextRevealMixed
          as="h1"
          delay={0.15}
          stagger={0.055}
          className="mx-auto mt-7 max-w-5xl font-display text-[clamp(2.6rem,8vw,6.2rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink-900"
          segments={[
            { text: "Flowers that" },
            { text: "never wilt,", className: "text-gradient-rose italic" },
            { text: "made one stitch at a time." },
          ]}
        />

        <motion.p
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.65, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg"
        >
          Handmade crochet bouquets, keychains, hair accessories and home textiles — worked by hand
          in India, made to order, and shipped anywhere. Retail and wholesale both welcome.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
        >
          <Magnetic strength={0.3}>
            <ButtonLink href="/shop" size="lg" className="w-full sm:w-auto">
              Shop the collection
              <ArrowRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-1" aria-hidden="true" />
            </ButtonLink>
          </Magnetic>

          <Magnetic strength={0.3}>
            <ButtonLink href="/wholesale" variant="outline" size="lg" className="w-full sm:w-auto">
              Wholesale enquiries
            </ButtonLink>
          </Magnetic>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="mt-16 flex justify-center"
        >
          <Link
            href="#categories"
            className="group flex flex-col items-center gap-2 text-ink-400 transition-colors hover:text-rose-500"
          >
            <span className="text-[10px] uppercase tracking-[0.28em]">Explore</span>
            <span className="relative grid h-10 w-6 place-items-start justify-center rounded-full border border-current pt-1.5">
              <motion.span
                className="block size-1 rounded-full bg-current"
                animate={{ y: [0, 13, 0], opacity: [1, 0.2, 1] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
              />
            </span>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
