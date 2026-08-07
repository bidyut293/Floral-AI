import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logError } from "@/lib/errors";

/**
 * OAuth / email-confirmation / password-recovery landing point.
 *
 * Supabase redirects here with a `code`, which we exchange for a session
 * cookie before forwarding the user on.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;

  const code = searchParams.get("code");
  const rawNext = searchParams.get("next");
  const errorDescription = searchParams.get("error_description");

  // `next` is attacker-controllable, so only same-origin relative paths pass.
  const next =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";

  if (errorDescription) {
    logError("auth.callback", new Error(errorDescription));
    return NextResponse.redirect(`${origin}/sign-in?error=oauth`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/sign-in?error=oauth`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/sign-in?error=not-configured`);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    logError("auth.exchangeCode", error);
    return NextResponse.redirect(`${origin}/sign-in?error=oauth`);
  }

  // Behind a proxy the forwarded host is the one the user actually sees.
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  const base = isLocal || !forwardedHost ? origin : `https://${forwardedHost}`;

  return NextResponse.redirect(`${base}${next}`);
}
