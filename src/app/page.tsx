import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { ProcessPreview } from "@/components/home/ProcessPreview";
import { StatsBand } from "@/components/home/StatsBand";
import { Testimonials } from "@/components/home/Testimonials";
import { WholesaleCta } from "@/components/home/WholesaleCta";
import { InstagramStrip } from "@/components/home/InstagramStrip";
import { JsonLd } from "@/components/seo/JsonLd";
import { itemListSchema } from "@/lib/seo";
import { getBestsellers } from "@/lib/data/products";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `${siteConfig.name} — Handmade Crochet Flowers, Bouquets & Gifts`,
  description:
    "Handmade crochet bouquets, keychains, hair accessories and home textiles. Made to order in India, shipped nationwide. Retail online, wholesale from 10 units.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={itemListSchema(getBestsellers(8), "Floral AI bestsellers")} />

      <Hero />
      <CategoryShowcase />
      <FeaturedProducts />
      <ProcessPreview />
      <StatsBand />
      <Testimonials />
      <WholesaleCta />
      <InstagramStrip />
    </>
  );
}
