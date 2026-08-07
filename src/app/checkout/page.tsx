import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/supabase/server";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Floral AI order.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  // Pre-fill the email for signed-in customers; guests check out fine without.
  const user = await getCurrentUser();

  return (
    <>
      <PageHeader
        title="Checkout"
        crumbs={[
          { name: "Bag", href: "/cart" },
          { name: "Checkout", href: "/checkout" },
        ]}
      />
      <section className="container-page pb-24">
        <CheckoutFlow defaultEmail={user?.email ?? undefined} />
      </section>
    </>
  );
}
