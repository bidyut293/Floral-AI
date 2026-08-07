import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { getMyOrders } from "@/lib/actions/orders";
import { formatDate, formatPrice } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Your Orders",
  robots: { index: false, follow: false },
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-cream-200 text-ink-600",
  confirmed: "bg-lilac-300/25 text-lilac-500",
  in_production: "bg-marigold-300/25 text-marigold-500",
  shipped: "bg-leaf-200/50 text-leaf-500",
  delivered: "bg-leaf-400 text-cream-50",
  cancelled: "bg-rose-100 text-rose-600",
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_production: "Being made",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default async function OrdersPage() {
  const orders = await getMyOrders();

  return (
    <div>
      <h1 className="font-display text-3xl text-ink-900">Your orders</h1>
      <p className="mt-2 text-sm text-ink-500">
        Everything you&rsquo;ve ordered, newest first.
      </p>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-border-soft py-20 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-cream-200">
            <Package className="size-7 text-clay-400" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-xl text-ink-800">No orders yet</h2>
          <p className="mx-auto mt-2 max-w-xs text-sm text-ink-500">
            When you place an order it&rsquo;ll show up here with its status and tracking.
          </p>
          <ButtonLink href="/shop" className="mt-6">
            Start shopping
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-[var(--radius-card)] border border-border-soft p-5 transition-shadow duration-500 hover:shadow-[var(--shadow-soft)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg text-ink-900">{order.order_number}</p>
                  <p className="mt-0.5 text-xs text-ink-400">
                    Placed {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-medium",
                      STATUS_STYLES[order.status],
                    )}
                  >
                    {STATUS_LABELS[order.status]}
                  </span>
                  <span className="font-display text-lg text-ink-900 tabular-nums">
                    {formatPrice(Number(order.total))}
                  </span>
                </div>
              </div>

              {Array.isArray(order.order_items) && order.order_items.length > 0 && (
                <ul className="mt-4 space-y-1.5 border-t border-border-soft pt-4">
                  {order.order_items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 text-sm">
                      <Link
                        href={`/product/${item.product_slug}`}
                        className="min-w-0 flex-1 truncate text-ink-600 transition-colors hover:text-rose-600"
                      >
                        {item.quantity} × {item.product_name}
                        {item.variant && (
                          <span className="text-ink-400"> · {item.variant}</span>
                        )}
                      </Link>
                      <span className="shrink-0 tabular-nums text-ink-500">
                        {formatPrice(Number(item.line_total))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
