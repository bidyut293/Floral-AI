"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navLinks } from "@/lib/site";
import { categories } from "@/lib/data/categories";
import { useCartStore, cartCount } from "@/lib/store/cart";
import { CrochetArt } from "@/components/art/CrochetArt";
import { Magnetic } from "@/components/motion/Magnetic";
import { AnnouncementBar } from "./AnnouncementBar";
import { Logo } from "./Logo";

const NAV_HEIGHT = 72;
const BAR_HEIGHT = 40;

export function Navbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [barVisible, setBarVisible] = useState(false);

  // The page's top padding lives in a CSS variable so it can follow the
  // announcement bar opening and closing without the layout needing to be a
  // Client Component.
  const handleBarVisibility = useCallback((visible: boolean) => {
    setBarVisible(visible);
    document.documentElement.style.setProperty(
      "--header-h",
      `${NAV_HEIGHT + (visible ? BAR_HEIGHT : 0)}px`,
    );
  }, []);

  const lines = useCartStore((state) => state.lines);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const openCart = useCartStore((state) => state.openCart);
  const count = cartCount(lines);

  // Hide on scroll down, reveal on scroll up — gives content the full viewport
  // without ever making the nav feel far away.
  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(current > 24);

    if (mobileOpen || shopOpen) return;
    setHidden(current > previous && current > 220);
  });

  // Any navigation closes every overlay.
  useEffect(() => {
    setMobileOpen(false);
    setShopOpen(false);
  }, [pathname]);

  // Lock body scroll behind the mobile sheet.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileOpen(false);
      setShopOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <motion.header
        initial={{ y: "-100%" }}
        // Percentage, not px: the header's height changes with the bar.
        animate={{ y: hidden ? "-100%" : 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-500",
          scrolled
            ? "glass border-b border-border-soft shadow-[var(--shadow-soft)]"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <AnnouncementBar onVisibilityChange={handleBarVisibility} />

        <nav className="container-page flex h-[72px] items-center justify-between gap-4" aria-label="Main">
          <Logo />

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const isShop = link.href === "/shop";
              return (
                <li
                  key={link.href}
                  onMouseEnter={() => isShop && setShopOpen(true)}
                  onMouseLeave={() => isShop && setShopOpen(false)}
                >
                  <Link
                    href={link.href}
                    aria-expanded={isShop ? shopOpen : undefined}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-300",
                      isActive(link.href) ? "text-rose-600" : "text-ink-600 hover:text-ink-900",
                    )}
                  >
                    {link.label}
                    {link.badge && (
                      <span className="ml-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 align-middle text-[9px] font-semibold uppercase tracking-wide text-cream-50">
                        {link.badge}
                      </span>
                    )}
                    {isActive(link.href) && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-rose-500/10"
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <Link
              href="/shop"
              aria-label="Search products"
              className="grid size-10 place-items-center rounded-full text-ink-600 transition-colors duration-300 hover:bg-cream-200/80 hover:text-ink-900"
            >
              <Search className="size-[18px]" aria-hidden="true" />
            </Link>

            <Link
              href={isAuthenticated ? "/account" : "/sign-in"}
              aria-label={isAuthenticated ? "Your account" : "Sign in"}
              className="hidden size-10 place-items-center rounded-full text-ink-600 transition-colors duration-300 hover:bg-cream-200/80 hover:text-ink-900 sm:grid"
            >
              <User className="size-[18px]" aria-hidden="true" />
            </Link>

            <Magnetic strength={0.25}>
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open cart${hasHydrated && count > 0 ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`}
                className="relative grid size-10 place-items-center rounded-full text-ink-600 transition-colors duration-300 hover:bg-cream-200/80 hover:text-ink-900"
              >
                <ShoppingBag className="size-[18px]" aria-hidden="true" />
                <AnimatePresence>
                  {hasHydrated && count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 22 }}
                      className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-cream-50"
                    >
                      {count > 99 ? "99+" : count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="grid size-10 place-items-center rounded-full text-ink-600 transition-colors duration-300 hover:bg-cream-200/80 lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </nav>

        {/* Mega menu */}
        <AnimatePresence>
          {shopOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => setShopOpen(true)}
              onMouseLeave={() => setShopOpen(false)}
              className="glass absolute inset-x-0 top-full hidden border-b border-border-soft shadow-[var(--shadow-lift)] lg:block"
            >
              <div className="container-page grid grid-cols-3 gap-8 py-8">
                <div className="col-span-2 grid grid-cols-3 gap-2">
                  {categories.map((category, index) => (
                    <motion.div
                      key={category.slug}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={`/shop/${category.slug}`}
                        className="group/cat flex items-start gap-3 rounded-2xl p-3 transition-colors duration-300 hover:bg-cream-200/60"
                      >
                        <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream-100">
                          <CrochetArt
                            art={category.art}
                            seed={category.slug}
                            className="size-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cat:scale-110"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-ink-800 group-hover/cat:text-rose-600">
                            {category.name}
                          </span>
                          <span className="mt-0.5 block text-xs text-ink-400">{category.tagline}</span>
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>

                <div className="flex flex-col gap-4">
                  <div className="rounded-2xl bg-gradient-to-br from-rose-50 to-cream-200 p-6">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-rose-600">
                      Buying in bulk?
                    </p>
                    <p className="mt-2 font-display text-xl text-ink-800">
                      Wholesale pricing from 10 units
                    </p>
                    <p className="mt-2 text-sm text-ink-500">
                      Tiered rates for boutiques, event planners and corporate gifting.
                    </p>
                    <Link
                      href="/wholesale"
                      className="link-underline mt-4 inline-block text-sm font-medium text-rose-600"
                    >
                      Request a quote
                    </Link>
                  </div>

                  {/* Secondary pages that don't earn a slot in the main bar. */}
                  <div className="flex flex-wrap gap-x-5 gap-y-2 px-1 text-xs text-ink-500">
                    <Link href="/about" className="link-underline hover:text-rose-600">
                      Our story
                    </Link>
                    <Link href="/contact" className="link-underline hover:text-rose-600">
                      Contact
                    </Link>
                    <Link href="/faq" className="link-underline hover:text-rose-600">
                      FAQ
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[70] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div
              className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-cream-50 shadow-[var(--shadow-float)]"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-border-soft px-5">
                <Logo compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="grid size-10 place-items-center rounded-full text-ink-600 hover:bg-cream-200"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                <ul className="space-y-1">
                  {navLinks.map((link, index) => (
                    <motion.li
                      key={link.href}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + index * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-4 py-3 font-display text-2xl transition-colors",
                          isActive(link.href) ? "text-rose-600" : "text-ink-800 hover:bg-cream-200",
                        )}
                      >
                        {link.label}
                        {link.badge && (
                          <span className="rounded-full bg-rose-500 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wide text-cream-50">
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    </motion.li>
                  ))}
                </ul>

                <div className="stitch-rule my-6" />

                <p className="px-4 text-[11px] uppercase tracking-[0.2em] text-ink-400">Categories</p>
                <ul className="mt-2 space-y-0.5">
                  {categories.map((category, index) => (
                    <motion.li
                      key={category.slug}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={`/shop/${category.slug}`}
                        className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ink-600 hover:bg-cream-200"
                      >
                        <span className="size-9 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                          <CrochetArt art={category.art} seed={category.slug} className="size-full" />
                        </span>
                        {category.name}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border-soft p-5">
                <Link
                  href={isAuthenticated ? "/account" : "/sign-in"}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-ink-800 text-sm font-medium text-cream-50"
                >
                  <User className="size-4" aria-hidden="true" />
                  {isAuthenticated ? "Your account" : "Sign in"}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
