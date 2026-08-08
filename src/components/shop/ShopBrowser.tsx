"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, LayoutGrid, Rows3, Search, SlidersHorizontal, X } from "lucide-react";
import { VisualSearch } from "./VisualSearch";
import { categories } from "@/lib/data/categories";
import { priceBounds } from "@/lib/data/products";
import { cn, formatPrice } from "@/lib/utils";
import { ProductCard } from "./ProductCard";
import type { Product } from "@/types/catalog";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

const PRICE_STEPS = [500, 1000, 1500, 2000, 3000];

interface ShopBrowserProps {
  products: Product[];
  /** Locks the category filter — used on /shop/[category]. */
  lockedCategory?: string;
}

export function ShopBrowser({ products, lockedCategory }: ShopBrowserProps) {
  const [query, setQuery] = useState("");
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<SortKey>("featured");
  const [dense, setDense] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visualOpen, setVisualOpen] = useState(false);

  // Keeps typing responsive on large catalogues — the grid re-filters at a
  // lower priority than the keystroke.
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();

    const result = products.filter((product) => {
      if (activeCategories.length && !activeCategories.includes(product.categorySlug)) {
        return false;
      }
      if (maxPrice !== null && product.price > maxPrice) return false;

      if (needle) {
        const haystack = [
          product.name,
          product.shortDescription,
          product.description,
          ...product.tags,
          ...product.materials,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }

      return true;
    });

    const sorted = [...result];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "newest":
        sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller),
        );
    }

    return sorted;
  }, [products, deferredQuery, activeCategories, maxPrice, sort]);

  const activeFilterCount =
    activeCategories.length + (maxPrice !== null ? 1 : 0) + (query.trim() ? 1 : 0);

  const toggleCategory = (slug: string) => {
    setActiveCategories((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  };

  const clearAll = () => {
    setActiveCategories([]);
    setMaxPrice(null);
    setQuery("");
  };

  const filterPanel = (
    <div className="space-y-8">
      {!lockedCategory && (
        <fieldset>
          <legend className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400">
            Category
          </legend>
          <div className="mt-3 space-y-1.5">
            {categories.map((category) => {
              const checked = activeCategories.includes(category.slug);
              return (
                <label
                  key={category.slug}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors duration-300",
                    checked ? "bg-rose-50 text-rose-700" : "text-ink-600 hover:bg-cream-200/70",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(category.slug)}
                    className="size-4 accent-rose-500"
                  />
                  {category.name}
                  <span className="ml-auto text-xs text-ink-400">
                    {products.filter((p) => p.categorySlug === category.slug).length}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400">
          Max price
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMaxPrice(null)}
            aria-pressed={maxPrice === null}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs transition-all duration-300",
              maxPrice === null
                ? "border-rose-500 bg-rose-500 text-cream-50"
                : "border-border-soft text-ink-600 hover:border-ink-800/30",
            )}
          >
            Any
          </button>
          {PRICE_STEPS.filter((step) => step <= priceBounds.max).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setMaxPrice(step)}
              aria-pressed={maxPrice === step}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs transition-all duration-300",
                maxPrice === step
                  ? "border-rose-500 bg-rose-500 text-cream-50"
                  : "border-border-soft text-ink-600 hover:border-ink-800/30",
              )}
            >
              Under {formatPrice(step)}
            </button>
          ))}
        </div>
      </fieldset>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700"
        >
          <X className="size-3.5" aria-hidden="true" />
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-24">{filterPanel}</div>
      </aside>

      <div>
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-400"
              aria-hidden="true"
            />
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <input
              id="shop-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search roses, keychains, scarves…"
              className="h-11 w-full rounded-full border border-border-soft bg-cream-100 pl-11 pr-14 text-sm text-ink-800 placeholder:text-ink-400 transition-[border-color,background-color] duration-300 focus:border-rose-400 focus:bg-cream-50 focus:outline-none focus:ring-4 focus:ring-rose-500/10"
            />

            {/* Search by photo lives inside the field, where people look for it. */}
            <button
              type="button"
              onClick={() => setVisualOpen(true)}
              aria-label="Search by photo"
              title="Search by photo"
              className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-ink-800 text-cream-50 transition-all duration-300 hover:bg-rose-500 hover:scale-105"
            >
              <Camera className="size-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border-soft px-4 text-sm text-ink-700 transition-colors hover:bg-cream-200 lg:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters
            {activeFilterCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-rose-500 text-[10px] font-semibold text-cream-50">
                {activeFilterCount}
              </span>
            )}
          </button>

          <label htmlFor="shop-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="h-11 rounded-full border border-border-soft bg-cream-100 px-4 text-sm text-ink-700 transition-colors focus:border-rose-400 focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="hidden items-center gap-0.5 rounded-full border border-border-soft p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setDense(false)}
              aria-label="Comfortable grid"
              aria-pressed={!dense}
              className={cn(
                "grid size-9 place-items-center rounded-full transition-colors",
                !dense ? "bg-ink-800 text-cream-50" : "text-ink-500 hover:bg-cream-200",
              )}
            >
              <LayoutGrid className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setDense(true)}
              aria-label="Dense grid"
              aria-pressed={dense}
              className={cn(
                "grid size-9 place-items-center rounded-full transition-colors",
                dense ? "bg-ink-800 text-cream-50" : "text-ink-500 hover:bg-cream-200",
              )}
            >
              <Rows3 className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="mt-4 text-sm text-ink-500" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          {activeFilterCount > 0 && " matching your filters"}
        </p>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-16 rounded-[var(--radius-card)] border border-dashed border-border-soft py-20 text-center">
            <p className="font-display text-2xl text-ink-800">Nothing matches that</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">
              Try a broader search, or clear the filters to see everything we make.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 rounded-full bg-ink-800 px-6 py-2.5 text-sm text-cream-50 transition-colors hover:bg-ink-900"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className={cn(
              "mt-6 grid gap-4 sm:gap-5",
              dense ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
            )}
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((product, index) => (
                <motion.div
                  key={product.slug}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.5,
                    ease: [0.16, 1, 0.3, 1],
                    // Only stagger what's plausibly above the fold.
                    delay: index < 9 ? index * 0.04 : 0,
                  }}
                >
                  <ProductCard
                    product={product}
                    priority={index < 3}
                    sizes={
                      dense
                        ? "(max-width: 640px) 50vw, 25vw"
                        : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    }
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <VisualSearch open={visualOpen} onClose={() => setVisualOpen(false)} />

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
          >
            <div
              className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-[2rem] bg-cream-50 p-6 pb-10"
            >
              <div className="mx-auto mb-6 h-1 w-10 rounded-full bg-cream-300" />
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-xl text-ink-800">Filters</h2>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Close filters"
                  className="grid size-9 place-items-center rounded-full text-ink-500 hover:bg-cream-200"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              {filterPanel}
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="mt-8 h-12 w-full rounded-full bg-rose-500 text-sm font-medium text-cream-50"
              >
                Show {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
