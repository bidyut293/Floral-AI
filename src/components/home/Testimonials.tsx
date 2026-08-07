"use client";

import { Quote, Star } from "lucide-react";
import { Marquee } from "@/components/motion/Marquee";
import { SectionHeading } from "@/components/ui/SectionHeading";

const REVIEWS = [
  {
    name: "Ananya R.",
    location: "Bengaluru",
    rating: 5,
    body: "Ordered the Scarlet Dozen for my parents' anniversary. My mother genuinely thought they were real until she touched them. Two years on it still looks new.",
    product: "Scarlet Dozen Rose Bouquet",
  },
  {
    name: "Meera S.",
    location: "Pune",
    rating: 5,
    body: "The lavender bag charm gets me stopped roughly once a week. I've bought six more as gifts at this point.",
    product: "Lavender Sprig Bag Charm",
  },
  {
    name: "Kavya T.",
    location: "Kochi",
    rating: 5,
    body: "I run a small gift store and ordered 60 mini bouquets wholesale. Consistent quality across every single one, and they arrived two days ahead of the quoted date.",
    product: "Wholesale — Mini Bouquets",
  },
  {
    name: "Ritu M.",
    location: "Delhi",
    rating: 5,
    body: "The table mat is genuinely a work of art. The stitching is so even it's hard to believe it's not machine-made. Washed it twice with no change.",
    product: "Rose Border Table Mat",
  },
  {
    name: "Sanjana P.",
    location: "Hyderabad",
    rating: 5,
    body: "Bought the sunflower clip on a whim and now half my friends have one. It holds thick hair without slipping, which I did not expect.",
    product: "Sunflower Hair Clip",
  },
  {
    name: "Farah K.",
    location: "Mumbai",
    rating: 4,
    body: "Beautiful scarf, exactly the colours shown. Took a bit longer than I hoped but they messaged me with an update before I even asked.",
    product: "Chestnut & Cream Striped Scarf",
  },
];

function ReviewCard({ review }: { review: (typeof REVIEWS)[number] }) {
  return (
    <figure className="mx-3 flex w-[330px] shrink-0 flex-col rounded-[var(--radius-card)] bg-cream-50 p-6 shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)] sm:w-[380px]">
      <Quote className="size-6 text-rose-300" aria-hidden="true" />

      <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-600">
        {review.body}
      </blockquote>

      <div
        className="mt-5 flex items-center gap-0.5"
        aria-label={`Rated ${review.rating} out of 5`}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={
              i < review.rating
                ? "size-3.5 fill-marigold-400 text-marigold-400"
                : "size-3.5 text-cream-300"
            }
            aria-hidden="true"
          />
        ))}
      </div>

      <figcaption className="mt-3 border-t border-border-soft pt-3">
        <span className="block text-sm font-medium text-ink-800">{review.name}</span>
        <span className="block text-xs text-ink-400">
          {review.location} · {review.product}
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  return (
    <section className="overflow-hidden bg-cream-100 py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="In their words"
          align="center"
          title="1,400 reviews, and the same thing keeps coming up"
          description="That it looks handmade in the good way — even, considered, and clearly made by a person."
        />
      </div>

      <div className="mt-14 space-y-5">
        <Marquee speed={58}>
          {REVIEWS.map((review) => (
            <ReviewCard key={review.name} review={review} />
          ))}
        </Marquee>

        <Marquee speed={68} reverse>
          {[...REVIEWS].reverse().map((review) => (
            <ReviewCard key={`r-${review.name}`} review={review} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
