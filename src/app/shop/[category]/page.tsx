import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { categories, getCategory } from "@/lib/data/categories";
import { getProductsByCategory } from "@/lib/data/products";
import { buildMetadata, breadcrumbSchema, itemListSchema } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { JsonLd } from "@/components/seo/JsonLd";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ category: string }>;
}

/** Pre-render every category at build time. */
export function generateStaticParams() {
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    return { title: "Category not found", robots: { index: false, follow: false } };
  }

  const count = getProductsByCategory(slug).length;

  return buildMetadata({
    title: `${category.name} — Handmade Crochet`,
    description: `${category.description.slice(0, 150)} Shop ${count} handmade pieces from Floral AI.`,
    path: `/shop/${slug}`,
    keywords: [
      `crochet ${category.name.toLowerCase()}`,
      `handmade ${category.name.toLowerCase()} India`,
      `buy ${category.name.toLowerCase()} online`,
    ],
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: slug } = await params;
  const category = getCategory(slug);

  if (!category) notFound();

  const categoryProducts = getProductsByCategory(slug);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Shop", path: "/shop" },
            { name: category.name, path: `/shop/${slug}` },
          ]),
          itemListSchema(categoryProducts, category.name),
        ]}
      />

      <PageHeader
        eyebrow={category.tagline}
        title={category.name}
        description={category.description}
        crumbs={[
          { name: "Shop", href: "/shop" },
          { name: category.name, href: `/shop/${slug}` },
        ]}
      />

      {/* Sibling categories */}
      <nav aria-label="Categories" className="container-page">
        <ul className="mask-fade-x flex gap-2 overflow-x-auto pb-2">
          <li>
            <Link
              href="/shop"
              className="inline-block whitespace-nowrap rounded-full border border-border-soft px-4 py-2 text-sm text-ink-600 transition-colors hover:border-ink-800/30 hover:bg-cream-200"
            >
              All
            </Link>
          </li>
          {categories.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/shop/${item.slug}`}
                aria-current={item.slug === slug ? "page" : undefined}
                className={cn(
                  "inline-block whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors",
                  item.slug === slug
                    ? "border-rose-500 bg-rose-500 text-cream-50"
                    : "border-border-soft text-ink-600 hover:border-ink-800/30 hover:bg-cream-200",
                )}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="container-page py-10 pb-24">
        <ShopBrowser products={categoryProducts} lockedCategory={slug} />
      </section>
    </>
  );
}
