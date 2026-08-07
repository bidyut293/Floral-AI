import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getRelatedProducts, products } from "@/lib/data/products";
import { getCategory } from "@/lib/data/categories";
import { buildMetadata, breadcrumbSchema, productSchema } from "@/lib/seo";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { ProductCard } from "@/components/shop/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    return { title: "Product not found", robots: { index: false, follow: false } };
  }

  return buildMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/product/${slug}`,
    keywords: [...product.tags, product.name.toLowerCase(), "handmade crochet"],
    type: "article",
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) notFound();

  const category = getCategory(product.categorySlug);
  const related = getRelatedProducts(slug, 4);

  return (
    <>
      <JsonLd
        data={[
          productSchema(product, category),
          breadcrumbSchema([
            { name: "Shop", path: "/shop" },
            ...(category ? [{ name: category.name, path: `/shop/${category.slug}` }] : []),
            { name: product.name, path: `/product/${slug}` },
          ]),
        ]}
      />

      {/* Breadcrumb only — the product's own <h1> lives in ProductDetail. */}
      <nav aria-label="Breadcrumb" className="container-page pb-6 pt-10">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ink-400">
          <li>
            <a href="/" className="transition-colors hover:text-rose-600">
              Home
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a href="/shop" className="transition-colors hover:text-rose-600">
              Shop
            </a>
          </li>
          {category && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <a href={`/shop/${category.slug}`} className="transition-colors hover:text-rose-600">
                  {category.name}
                </a>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li className="text-ink-600" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <ProductDetail product={product} category={category} />

      {related.length > 0 && (
        <section className="border-t border-border-soft bg-cream-100 py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow="You might also like"
              title="Pairs well with"
              link={{ href: "/shop", label: "Browse everything" }}
            />
            <RevealGroup className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <RevealItem key={item.slug}>
                  <ProductCard
                    product={item}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}
    </>
  );
}
