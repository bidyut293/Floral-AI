import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Your Bag",
  description: "Review the handmade pieces in your bag before checking out.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <PageHeader
        title="Your bag"
        description="Everything here is made to order, so you can still change colours or quantities."
        crumbs={[{ name: "Bag", href: "/cart" }]}
      />
      <section className="container-page pb-24">
        <CartView />
      </section>
    </>
  );
}
