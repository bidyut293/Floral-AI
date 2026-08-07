import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database";

/** Routes that require an authenticated session. */
const PROTECTED_PREFIXES = ["/account"];

/** Auth routes a signed-in user should be bounced away from. */
const AUTH_ROUTES = ["/sign-in", "/sign-up", "/forgot-password"];

/**
 * Refreshes the Supabase auth cookie on every request and guards protected
 * routes. Auth cookies are short-lived; without this the user silently
 * "logs out" whenever the access token expires mid-session.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  // Without credentials there is no session to refresh — let everything through
  // and let the pages themselves render their demo-mode notices.
  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient<Database>(env.supabaseUrl!, env.supabaseAnonKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // IMPORTANT: getUser() revalidates the token against Supabase. Do not
  // replace with getSession(), which trusts the cookie contents unverified.
  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Network hiccup reaching Supabase — fail open rather than locking users
    // out of the entire site. Protected pages re-check server-side anyway.
    return response;
  }

  const { pathname, search } = request.nextUrl;

  if (!user && PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/sign-in";
    redirectUrl.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(redirectUrl);
  }

  if (user && AUTH_ROUTES.some((route) => pathname.startsWith(route))) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/account";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
