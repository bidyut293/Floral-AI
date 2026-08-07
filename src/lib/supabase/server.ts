import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env, isSupabaseConfigured, getServiceRoleKey } from "@/lib/env";
import type { Database } from "@/types/database";

type ServerClient = ReturnType<typeof createServerClient<Database>>;

/**
 * Supabase client for Server Components, Route Handlers and Server Actions.
 *
 * Returns `null` when unconfigured. Cookie writes are wrapped because Next
 * throws if a Server Component (as opposed to an action/handler) tries to set
 * one — in that case the middleware has already refreshed the session, so
 * swallowing is the documented, correct behaviour.
 */
export async function createSupabaseServerClient(): Promise<ServerClient | null> {
  if (!isSupabaseConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl!, env.supabaseAnonKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component — middleware owns session refresh.
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses RLS entirely, so it is only ever used for
 * operations we have already authorised ourselves — currently: writing guest
 * orders, which by definition have no authenticated user to attribute to.
 *
 * Never import this into a Client Component.
 */
export function createSupabaseAdminClient(): ServerClient | null {
  const serviceKey = getServiceRoleKey();
  if (!isSupabaseConfigured || !serviceKey) return null;

  return createServerClient<Database>(env.supabaseUrl!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    cookies: {
      getAll: () => [],
      setAll: () => {},
    },
  });
}

/** Current authenticated user, or null. Never throws. */
export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

/** Current user plus their profile row. */
export async function getCurrentProfile() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { user: null, profile: null };

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile };
}
