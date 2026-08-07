"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/data/categories";
import { products } from "@/lib/data/products";
import { CrochetArt } from "@/components/art/CrochetArt";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

/** Counts per category, computed once at module load. */
const countsBySlug = categories.reduce<Record<string, number>>((acc, category) => {
  acc[category.slug] = products.filter((product) => product.categorySlug === category.slug).length;
  return acc;
}, {});

/**
 * Editorial bento grid — the first two tiles span wider so the layout reads
 * as a composed spread rather than a uniform grid of boxes.
 */
const SPANS = [
  "md:col-span-3 md:row-span-2",
  "md:col-span-3",
  "md:col-span-3",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
];

export function CategoryShowcase() {
  return (
    <section id="categories" className="container-page scroll-mt-24 py-24 lg:py-32">
      <SectionHeading
        eyebrow="Browse by category"
        title="Six things we make, and make well"
        description="We keep the range deliberately narrow. Everything here is something we've made hundreds of times and know how to get right."
        link={{ href: "/shop", label: "View all products" }}
      />

      <RevealGroup className="mt-14 grid auto-rows-[260px] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-6" stagger={0.09}>
        {categories.map((category, index) => (
          <RevealItem key={category.slug} className={cn("min-h-0", SPANS[index])}>
            <Link
              href={`/shop/${category.slug}`}
              className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-cream-200 p-6 shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-float)]"
            >
              {/* Art */}
              <div className="absolute inset-0">
                <CrochetArt
                  art={category.art}
                  seed={`cat-${category.slug}`}
                  className="size-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]"
                />
              </div>

              {/* Scrim — keeps the label readable over any artwork */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/25 to-transparent transition-opacity duration-500 group-hover:from-ink-900/85"
              />

              <div className="relative">
                <p className="text-[10px] uppercase tracking-[0.2em] text-cream-200/70">
                  {countsBySlug[category.slug]} pieces
                </p>
                <h3 className="mt-1.5 font-display text-2xl leading-tight text-cream-50">
                  {category.name}
                </h3>
                <p className="mt-1 max-w-xs text-sm text-cream-200/80">{category.tagline}</p>

                <motion.span
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-cream-50"
                  initial={false}
                >
                  <span className="link-underline">Shop {category.name.toLowerCase()}</span>
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </motion.span>
              </div>
            </Link>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
