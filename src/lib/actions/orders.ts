"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";
import { checkoutSchema, fieldErrorsFrom } from "@/lib/validation";
import { echoValues, fail, logError, ok, toUserMessage, type ActionResult } from "@/lib/errors";
import { getProduct } from "@/lib/data/products";
import { shippingFeeFor } from "@/lib/pricing";
import { generateOrderNumber, sleep } from "@/lib/utils";
import { env, isSupabaseConfigured } from "@/lib/env";
import type { PaymentMethod, ShippingAddress } from "@/types/database";

export interface PlacedOrder {
  orderNumber: string;
  total: number;
  email: string;
  paymentMethod: PaymentMethod;
  /** True when no database was connected and nothing was persisted. */
  demo: boolean;
  estimatedDispatch: string;
}

/**
 * Re-prices the cart from the server-side catalogue.
 *
 * The client sends slugs and quantities; it does *not* get to decide what
 * anything costs. Prices, variant surcharges and the shipping threshold are
 * all recomputed here, so a tampered request just gets charged the real
 * amount.
 */
interface PricedLine {
  product_slug: string;
  product_name: string;
  variant: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  image_url: string | null;
}

type RepricedCart =
  | { error: string }
  | { lines: PricedLine[]; subtotal: number; shipping: number; total: number };

function repriceCart(
  items: { slug: string; variant?: string | null; quantity: number }[],
): RepricedCart {
  const lines: PricedLine[] = [];

  for (const item of items) {
    const product = getProduct(item.slug);
    if (!product) {
      return { error: `"${item.slug}" is no longer available. Please remove it and try again.` };
    }
    if (!product.inStock) {
      return { error: `${product.name} is currently unavailable.` };
    }

    const variant = item.variant
      ? product.variants.find((option) => option.label === item.variant || option.id === item.variant)
      : product.variants[0] ?? null;

    const quantity = Math.max(1, Math.min(99, Math.trunc(item.quantity)));
    const unitPrice = product.price + (variant?.priceDelta ?? 0);

    lines.push({
      product_slug: product.slug,
      product_name: product.name,
      variant: variant?.label ?? null,
      unit_price: unitPrice,
      quantity,
      line_total: unitPrice * quantity,
      image_url: product.images[0] ?? null,
    });
  }

  const subtotal = lines.reduce((total, line) => total + line.line_total, 0);
  const shipping = shippingFeeFor(subtotal);

  return { lines, subtotal, shipping, total: subtotal + shipping };
}

function estimatedDispatch(items: { slug: string }[]): string {
  // Quote the slowest item in the basket — the order ships as one parcel.
  const maxLead = items.reduce((slowest, item) => {
    const product = getProduct(item.slug);
    return Math.max(slowest, product?.leadTimeDays[1] ?? 7);
  }, 0);

  const date = new Date();
  date.setDate(date.getDate() + maxLead);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long" }).format(date);
}

/**
 * Simulated payment authorisation.
 *
 * `NEXT_PUBLIC_PAYMENTS_MODE=mock` (the default) exercises the whole checkout
 * flow — including a realistic delay and a deterministic failure path — with
 * no gateway credentials. Swap this for a Razorpay/Stripe order + webhook when
 * you go live; the surrounding flow doesn't need to change.
 */
async function authorisePayment(
  method: PaymentMethod,
  amount: number,
): Promise<{ ok: true; reference: string } | { ok: false; reason: string }> {
  if (env.paymentsMode === "live") {
    return {
      ok: false,
      reason:
        "Live payments aren't configured yet. Set your gateway keys, or use NEXT_PUBLIC_PAYMENTS_MODE=mock.",
    };
  }

  // Cash on delivery isn't authorised at checkout at all.
  if (method === "cod") {
    return { ok: true, reference: `COD-${Date.now().toString(36).toUpperCase()}` };
  }

  await sleep(900);

  // Deterministic test hook: totals ending in .99 always decline, so the
  // failure path is reachable without random flakiness.
  if (Math.round(amount * 100) % 100 === 99) {
    return { ok: false, reason: "Your bank declined this payment. Please try another method." };
  }

  return { ok: true, reference: `MOCK-${method.toUpperCase()}-${Date.now().toString(36).toUpperCase()}` };
}

export async function placeOrderAction(
  _prev: ActionResult<PlacedOrder> | null,
  formData: FormData,
): Promise<ActionResult<PlacedOrder>> {
  // The cart travels as JSON in a hidden field.
  // Echoed back on failure so React's post-action form reset
  // doesn't wipe what the customer typed.
  const submitted = echoValues(formData);

  let rawItems: unknown;
  try {
    rawItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return fail("We couldn't read your cart. Please refresh and try again.", undefined, submitted);
  }

  const parsed = checkoutSchema.safeParse({
    email: formData.get("email"),
    address: {
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      line1: formData.get("line1"),
      line2: formData.get("line2"),
      city: formData.get("city"),
      state: formData.get("state"),
      postalCode: formData.get("postalCode"),
      country: formData.get("country") || "India",
    },
    paymentMethod: formData.get("paymentMethod"),
    notes: formData.get("notes"),
    items: rawItems,
  });

  if (!parsed.success) {
    return fail("Please check the details below.", fieldErrorsFrom(parsed.error), submitted);
  }

  const priced = repriceCart(
    parsed.data.items.map((item) => ({
      slug: item.slug,
      variant: item.variant ?? null,
      quantity: item.quantity,
    })),
  );

  if ("error" in priced) return fail(priced.error, undefined, submitted);

  const payment = await authorisePayment(parsed.data.paymentMethod, priced.total);
  if (!payment.ok) return fail(payment.reason, undefined, submitted);

  const orderNumber = generateOrderNumber();
  const address: ShippingAddress = {
    fullName: parsed.data.address.fullName,
    phone: parsed.data.address.phone,
    line1: parsed.data.address.line1,
    line2: parsed.data.address.line2 || null,
    city: parsed.data.address.city,
    state: parsed.data.address.state,
    postalCode: parsed.data.address.postalCode,
    country: parsed.data.address.country,
  };

  const summary: PlacedOrder = {
    orderNumber,
    total: priced.total,
    email: parsed.data.email,
    paymentMethod: parsed.data.paymentMethod,
    demo: !isSupabaseConfigured,
    estimatedDispatch: estimatedDispatch(parsed.data.items),
  };

  // No database configured — the flow still completes so it can be demoed,
  // but we're explicit that nothing was stored.
  if (!isSupabaseConfigured) return ok(summary);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return ok(summary);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Guest orders have no auth.uid() to satisfy the RLS insert policy, so they
  // go through the service-role client instead. Signed-in orders use the
  // user's own client so the policy still does its job.
  const writer = user ? supabase : createSupabaseAdminClient();

  if (!writer) {
    logError("orders.place", new Error("No service-role key for guest checkout"));
    return fail(
      "Guest checkout isn't available right now. Please sign in and try again, or contact us.",
      undefined,
      submitted,
    );
  }

  const { data: order, error: orderError } = await writer
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: user?.id ?? null,
      email: parsed.data.email,
      phone: address.phone,
      status: "confirmed",
      payment_status: parsed.data.paymentMethod === "cod" ? "pending" : "paid",
      payment_method: parsed.data.paymentMethod,
      payment_ref: payment.reference,
      subtotal: priced.subtotal,
      shipping_fee: priced.shipping,
      total: priced.total,
      shipping_address: address,
      notes: parsed.data.notes || null,
      is_demo: env.paymentsMode === "mock",
    })
    .select("id")
    .single();

  if (orderError || !order) {
    logError("orders.place", orderError, { orderNumber });
    return fail(
      toUserMessage(orderError, "We couldn't save your order. You have not been charged."),
      undefined,
      submitted,
    );
  }

  const { error: itemsError } = await writer
    .from("order_items")
    .insert(priced.lines.map((line) => ({ ...line, order_id: order.id })));

  if (itemsError) {
    // The order exists but has no lines — remove it rather than leaving a
    // half-written record that would confuse both us and the customer.
    logError("orders.placeItems", itemsError, { orderNumber, orderId: order.id });
    await writer.from("orders").delete().eq("id", order.id);
    return fail("We couldn't save your order items. You have not been charged. Please try again.", undefined, submitted);
  }

  revalidatePath("/account/orders");
  return ok(summary);
}

/** Order history for the signed-in user. */
export async function getMyOrders() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    logError("orders.list", error, { userId: user.id });
    return [];
  }

  return data ?? [];
}
