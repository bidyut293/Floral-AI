import { getBestsellers } from "@/lib/data/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";

export function FeaturedProducts() {
  const featured = getBestsellers(8);

  return (
    <section className="relative py-24 lg:py-32">
      {/* Warm band behind the grid */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cream-100" />

      <div className="container-page">
        <SectionHeading
          eyebrow="Most loved"
          title="What people keep coming back for"
          description="Ranked by what actually leaves the studio most often — not by what we'd like to sell."
          link={{ href: "/shop", label: "Shop everything" }}
        />

        <RevealGroup
          className="mt-14 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
          stagger={0.07}
        >
          {featured.map((product, index) => (
            <RevealItem key={product.slug}>
              <ProductCard
                product={product}
                priority={index < 4}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
