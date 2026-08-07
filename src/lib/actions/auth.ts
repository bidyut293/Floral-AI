"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { echoValues, fail, logError, ok, toUserMessage, type ActionResult } from "@/lib/errors";
import {
  fieldErrorsFrom,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validation";

const NOT_CONFIGURED =
  "Accounts are not available yet — Supabase hasn't been connected. See .env.example to set it up.";

/** Origin of the current request, so OAuth redirects work on any deploy URL. */
async function getOrigin(): Promise<string> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) return origin;

  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

/**
 * `next` comes from a query string, so it must be treated as untrusted. Only
 * same-origin relative paths are allowed — otherwise this is an open redirect.
 */
function safeRedirectPath(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//")) {
    return "/account";
  }
  return next;
}

export async function signInAction(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  // Echoed back on failure so React's post-action form reset
  // doesn't wipe what the customer typed.
  const submitted = echoValues(formData);

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error), submitted);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return fail(NOT_CONFIGURED, undefined, submitted);

  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    logError("auth.signIn", error, { email: parsed.data.email });
    return fail(toUserMessage(error, "We couldn't sign you in. Please try again."), undefined, submitted);
  }

  revalidatePath("/", "layout");
  redirect(safeRedirectPath(formData.get("next")));
}

export async function signUpAction(
  _prev: ActionResult<{ needsConfirmation: boolean }> | null,
  formData: FormData,
): Promise<ActionResult<{ needsConfirmation: boolean }>> {
  // Echoed back on failure so React's post-action form reset
  // doesn't wipe what the customer typed.
  const submitted = echoValues(formData);

  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error), submitted);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return fail(NOT_CONFIGURED, undefined, submitted);

  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    logError("auth.signUp", error, { email: parsed.data.email });
    return fail(toUserMessage(error, "We couldn't create your account. Please try again."), undefined, submitted);
  }

  // With email confirmation on, Supabase returns a user but no session.
  const needsConfirmation = Boolean(data.user && !data.session);

  if (!needsConfirmation) {
    revalidatePath("/", "layout");
  }

  return ok({ needsConfirmation });
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) logError("auth.signOut", error);
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function forgotPasswordAction(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return fail(NOT_CONFIGURED);

  const origin = await getOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  // Deliberately not surfaced: telling the caller whether the address exists
  // would turn this endpoint into an account-enumeration oracle.
  if (error) logError("auth.forgotPassword", error, { email: parsed.data.email });

  return ok(null);
}

export async function resetPasswordAction(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return fail("Please check the fields below.", fieldErrorsFrom(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return fail(NOT_CONFIGURED);

  // The recovery link established a session in middleware; without it there is
  // nothing to update.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("This reset link has expired. Please request a new one.");
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    logError("auth.resetPassword", error);
    return fail(toUserMessage(error, "We couldn't update your password. Please try again."));
  }

  revalidatePath("/", "layout");
  redirect("/account?password-updated=1");
}

export async function signInWithGoogleAction(formData: FormData): Promise<void> {
  if (!isSupabaseConfigured) redirect("/sign-in?error=not-configured");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=not-configured");

  const origin = await getOrigin();
  const next = safeRedirectPath(formData.get("next"));

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { access_type: "offline", prompt: "consent" },
    },
  });

  if (error || !data.url) {
    logError("auth.google", error);
    redirect("/sign-in?error=oauth");
  }

  redirect(data.url);
}

export async function updateProfileAction(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fail(NOT_CONFIGURED);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return fail("Please sign in again.");

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (fullName.length < 2) {
    return fail("Please check the fields below.", { fullName: ["Please enter your name."] });
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone: phone || null })
    .eq("id", user.id);

  if (error) {
    logError("auth.updateProfile", error, { userId: user.id });
    return fail(toUserMessage(error, "We couldn't save your details. Please try again."));
  }

  revalidatePath("/account");
  return ok(null);
}
