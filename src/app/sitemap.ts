import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { categories } from "@/lib/data/categories";
import { products } from "@/lib/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = (
    [
      { url: absoluteUrl("/"), priority: 1, changeFrequency: "weekly" },
      { url: absoluteUrl("/shop"), priority: 0.9, changeFrequency: "weekly" },
      { url: absoluteUrl("/try-on"), priority: 0.85, changeFrequency: "monthly" },
      { url: absoluteUrl("/join"), priority: 0.8, changeFrequency: "weekly" },
      { url: absoluteUrl("/watch"), priority: 0.75, changeFrequency: "monthly" },
      { url: absoluteUrl("/how-we-make"), priority: 0.8, changeFrequency: "monthly" },
      { url: absoluteUrl("/wholesale"), priority: 0.8, changeFrequency: "monthly" },
      { url: absoluteUrl("/about"), priority: 0.7, changeFrequency: "monthly" },
      { url: absoluteUrl("/contact"), priority: 0.6, changeFrequency: "yearly" },
      { url: absoluteUrl("/faq"), priority: 0.5, changeFrequency: "monthly" },
      { url: absoluteUrl("/shipping-returns"), priority: 0.4, changeFrequency: "yearly" },
      { url: absoluteUrl("/privacy"), priority: 0.3, changeFrequency: "yearly" },
      { url: absoluteUrl("/sign-in"), priority: 0.3, changeFrequency: "yearly" },
      { url: absoluteUrl("/sign-up"), priority: 0.3, changeFrequency: "yearly" },
    ] satisfies MetadataRoute.Sitemap
  ).map((entry) => ({ ...entry, lastModified: now }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absoluteUrl(`/shop/${category.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteUrl(`/product/${product.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: product.featured ? 0.8 : 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
