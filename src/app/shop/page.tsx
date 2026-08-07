import type { Metadata } from "next";
import { products } from "@/lib/data/products";
import { buildMetadata, breadcrumbSchema, itemListSchema } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildMetadata({
  title: "Shop All Handmade Crochet",
  description:
    "Browse every piece we make — crochet bouquets, keychains, hair accessories, table mats, scarves and single stems. Handmade to order and shipped across India.",
  path: "/shop",
  keywords: [
    "buy crochet flowers online",
    "handmade crochet shop India",
    "crochet bouquet price",
    "crochet keychain online",
  ],
});

export default function ShopPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Shop", path: "/shop" }]),
          itemListSchema(products, "All Floral AI products"),
        ]}
      />

      <PageHeader
        eyebrow={`${products.length} pieces`}
        title="Everything we make, in one place"
        description="Each piece is worked by hand and made to order, so colours can be swapped and lead times are real. Filter by category or price to narrow it down."
        crumbs={[{ name: "Shop", href: "/shop" }]}
      />

      <section className="container-page pb-24">
        <ShopBrowser products={products} />
      </section>
    </>
  );
}
