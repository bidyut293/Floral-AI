import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/seo/JsonLd";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = buildMetadata({
  title: "Shipping & Returns",
  description:
    "Shipping rates, lead times, international delivery and the returns policy for handmade Floral AI orders.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([{ name: "Shipping & Returns", path: "/shipping-returns" }])}
      />

      <PageHeader
        eyebrow="Help"
        title="Shipping & returns"
        description="Everything is made to order by hand, which changes how shipping and returns work. Here's exactly what to expect."
        crumbs={[{ name: "Shipping & Returns", href: "/shipping-returns" }]}
      />

      <section className="container-page pb-24">
        <Reveal>
          <Prose>
            <h2>Shipping within India</h2>
            <p>
              Orders over {formatPrice(siteConfig.freeShippingThreshold)} ship free. Below that
              there&rsquo;s a flat fee of {formatPrice(siteConfig.flatShippingFee)}, wherever you
              are in the country.
            </p>

            <h3>Lead times</h3>
            <p>
              We hold almost no stock — each piece is made after you order it. The dispatch window
              is listed on every product page:
            </p>
            <ul>
              <li>Keychains, single stems and hair accessories — 2 to 4 working days</li>
              <li>Bouquets and potted arrangements — 4 to 10 working days</li>
              <li>Table mats, coasters and wearables — 5 to 14 working days</li>
            </ul>
            <p>
              If your basket has several items, we quote the slowest one and send everything in a
              single parcel. Transit is typically a further 2 to 5 days once it&rsquo;s with the
              courier.
            </p>

            <h3>Tracking</h3>
            <p>
              You&rsquo;ll get a tracking link by email the moment the parcel is collected. If
              you&rsquo;ve got an account, it also appears under{" "}
              <Link href="/account/orders">your orders</Link>.
            </p>

            <h2>International shipping</h2>
            <p>
              We ship worldwide on request. Freight is quoted per order because it depends heavily
              on weight and destination —{" "}
              <Link href="/contact">send us a message</Link> with your country and roughly what
              you&rsquo;d like, and we&rsquo;ll come back with a total before you commit.
            </p>
            <p>
              Any customs duties or import taxes are the recipient&rsquo;s responsibility and
              aren&rsquo;t included in what you pay us.
            </p>

            <h2>Returns</h2>
            <h3>What we can&rsquo;t take back</h3>
            <p>
              Because every piece is made to order — often in a colour you chose — we can&rsquo;t
              accept returns simply because you changed your mind. There&rsquo;s no shelf to put it
              back on.
            </p>

            <h3>What we&rsquo;ll always fix</h3>
            <p>
              If any of the following happens, tell us within <strong>7 days</strong> of delivery
              with a photo, and we&rsquo;ll remake the piece or refund you in full — your choice, no
              argument:
            </p>
            <ul>
              <li>It arrived damaged</li>
              <li>It isn&rsquo;t what you ordered</li>
              <li>It doesn&rsquo;t match the description or the colour you selected</li>
              <li>A seam or join has come undone</li>
            </ul>
            <p>
              Email <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>{" "}
              with your order number and we&rsquo;ll sort it out. Refunds go back to the original
              payment method within 5 to 7 working days of us agreeing them.
            </p>

            <h3>Cancellations</h3>
            <p>
              You can cancel for a full refund any time before we start making your order. Once a
              piece is on the hook it can&rsquo;t be unpicked, so cancellation isn&rsquo;t possible
              after that point.
            </p>

            <h2>Cash on delivery</h2>
            <p>
              COD is available across India. The courier collects payment on arrival. Refused COD
              parcels may mean we ask for prepayment on future orders — each one represents days of
              work that can&rsquo;t be resold.
            </p>

            <h2>Wholesale orders</h2>
            <p>
              Bulk orders run on their own schedule and payment terms — see the{" "}
              <Link href="/wholesale">wholesale page</Link> for details.
            </p>
          </Prose>
        </Reveal>
      </section>
    </>
  );
}
