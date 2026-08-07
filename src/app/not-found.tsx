import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { CrochetArt } from "@/components/art/CrochetArt";
import { ButtonLink } from "@/components/ui/Button";
import { categories } from "@/lib/data/categories";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70dvh] items-center py-20">
      <div className="grid w-full items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="font-display text-[clamp(5rem,14vw,10rem)] font-semibold leading-none tracking-tighter text-gradient-rose">
            404
          </p>

          <h1 className="mt-4 font-display text-[clamp(1.6rem,3.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.03em] text-ink-900">
            This one dropped a stitch
          </h1>

          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-500">
            The page you were after doesn&rsquo;t exist — it may have moved, or the link might have
            a typo. Here&rsquo;s the way back.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/" size="lg">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back home
            </ButtonLink>
            <ButtonLink href="/shop" variant="outline" size="lg">
              <Search className="size-4" aria-hidden="true" />
              Browse the shop
            </ButtonLink>
          </div>

          <div className="mt-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-400">Or jump to</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/shop/${category.slug}`}
                    className="inline-block rounded-full border border-border-soft px-3.5 py-1.5 text-xs text-ink-600 transition-colors duration-300 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hidden overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-lift)] lg:block">
          <CrochetArt
            art={{ kind: "leafy-sprig", palette: ["#74995f", "#4e7540", "#a3bf95", "#faf4e9"] }}
            seed="not-found"
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
