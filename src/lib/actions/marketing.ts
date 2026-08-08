"use server";

import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";
import { echoValues, fail, logError, ok, toUserMessage, type ActionResult } from "@/lib/errors";
import {
  applicationSchema,
  contactSchema,
  fieldErrorsFrom,
  newsletterSchema,
  wholesaleSchema,
} from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/env";

/**
 * Public form submissions.
 *
 * These are all writable by anonymous visitors, so each one validates
 * server-side and relies on the RLS insert-only policies in
 * supabase/migrations/0001_init.sql — anonymous users can write, but only
 * admins can read back.
 */

/** Without a database we still want the form to *work* for the visitor. */
function demoModeNotice(what: string) {
  return `Thanks! ${what} Note: this site isn't connected to a database yet, so nothing was saved — see .env.example.`;
}

export async function subscribeNewsletterAction(
  _prev: ActionResult<{ message: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return fail("Please enter a valid email address.", fieldErrorsFrom(parsed.error));
  }

  if (!isSupabaseConfigured) {
    return ok({ message: demoModeNotice("You'd be on the list.") });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return ok({ message: demoModeNotice("You'd be on the list.") });

  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert({ email: parsed.data.email, source: String(formData.get("source") ?? "footer") });

  // 23505 = already subscribed. That's a success from the visitor's point of
  // view, and saying otherwise would confirm whether an address is on the list.
  if (error && error.code !== "23505") {
    logError("marketing.newsletter", error);
    return fail(toUserMessage(error, "We couldn't sign you up just now. Please try again."));
  }

  return ok({ message: "You're on the list. We'll be in touch when the next batch is ready." });
}

export async function submitContactAction(
  _prev: ActionResult<{ message: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  // Echoed back on failure so React's post-action form reset
  // doesn't wipe what the customer typed.
  const submitted = echoValues(formData);

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error), submitted);
  }

  // Honeypot tripped — respond as if it succeeded so bots don't learn anything.
  if (parsed.data.website) {
    return ok({ message: "Thanks — we'll be in touch soon." });
  }

  if (!isSupabaseConfigured) {
    return ok({ message: demoModeNotice("Your message would have reached us.") });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return ok({ message: demoModeNotice("Your message would have reached us.") });

  const { error } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject || null,
    message: parsed.data.message,
  });

  if (error) {
    logError("marketing.contact", error);
    return fail(toUserMessage(error, "We couldn't send your message. Please email us directly."), undefined, submitted);
  }

  return ok({ message: "Thanks — your message is with us. We usually reply within a day or two." });
}

export async function submitWholesaleAction(
  _prev: ActionResult<{ message: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  const rawQty = formData.get("estimatedQty");

  // Echoed back on failure so React's post-action form reset
  // doesn't wipe what the customer typed.
  const submitted = echoValues(formData);

  const parsed = wholesaleSchema.safeParse({
    contactName: formData.get("contactName"),
    businessName: formData.get("businessName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    country: formData.get("country") || "India",
    categories: formData.getAll("categories").map(String),
    estimatedQty: rawQty ? Number(rawQty) : undefined,
    targetDate: formData.get("targetDate"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error), submitted);
  }

  if (!isSupabaseConfigured) {
    return ok({ message: demoModeNotice("Your enquiry would have reached our team.") });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return ok({ message: demoModeNotice("Your enquiry would have reached our team.") });

  // Attribute the enquiry to the signed-in account when there is one.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("wholesale_enquiries").insert({
    user_id: user?.id ?? null,
    contact_name: parsed.data.contactName,
    business_name: parsed.data.businessName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    city: parsed.data.city || null,
    country: parsed.data.country,
    categories: parsed.data.categories,
    estimated_qty: parsed.data.estimatedQty,
    target_date: parsed.data.targetDate || null,
    message: parsed.data.message || null,
  });

  if (error) {
    logError("marketing.wholesale", error);
    return fail(
      toUserMessage(error, "We couldn't submit your enquiry. Please email us directly instead."),
      undefined,
      submitted,
    );
  }

  return ok({
    message:
      "Enquiry received. We'll come back with a quote and lead times within two working days.",
  });
}

/**
 * Applications from /join — both "work with us" and "learn with us".
 *
 * Same posture as the other public forms: validated server-side, written under
 * an insert-only RLS policy, and honest about demo mode when there's no DB.
 */
export async function submitApplicationAction(
  _prev: ActionResult<{ message: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ message: string }>> {
  const submitted = echoValues(formData);

  const parsed = applicationSchema.safeParse({
    track: formData.get("track"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    country: formData.get("country") || "India",
    optionSlug: formData.get("optionSlug"),
    skill: formData.get("skill") || "none",
    availability: formData.get("availability"),
    portfolioUrl: formData.get("portfolioUrl"),
    message: formData.get("message"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error), submitted);
  }

  // Honeypot tripped — look successful so bots learn nothing.
  if (parsed.data.website) {
    return ok({ message: "Thanks — we'll be in touch soon." });
  }

  const isWork = parsed.data.track === "work";
  const successMessage = isWork
    ? "Application received. We read every one ourselves and reply within a week, either way."
    : "You're on the list. We'll email you the next available dates and how to pay.";

  if (!isSupabaseConfigured) {
    return ok({
      message: demoModeNotice(
        isWork ? "Your application would have reached us." : "Your booking would have reached us.",
      ),
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return ok({ message: demoModeNotice("Your application would have reached us.") });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("applications").insert({
    user_id: user?.id ?? null,
    track: parsed.data.track,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    city: parsed.data.city || null,
    country: parsed.data.country,
    option_slug: parsed.data.optionSlug,
    skill: parsed.data.skill,
    availability: parsed.data.availability || null,
    portfolio_url: parsed.data.portfolioUrl || null,
    message: parsed.data.message || null,
  });

  if (error) {
    logError("marketing.application", error, { track: parsed.data.track });
    return fail(
      toUserMessage(error, "We couldn't submit that. Please email us directly instead."),
      undefined,
      submitted,
    );
  }

  return ok({ message: successMessage });
}

/** Used by the admin-facing pieces; kept here so all enquiry logic lives together. */
export async function countPendingEnquiries(): Promise<number> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("wholesale_enquiries")
    .select("*", { count: "exact", head: true })
    .eq("status", "new");

  if (error) {
    logError("marketing.countEnquiries", error);
    return 0;
  }

  return count ?? 0;
}
