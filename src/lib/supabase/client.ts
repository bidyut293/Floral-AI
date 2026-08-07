"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database";

type BrowserClient = ReturnType<typeof createBrowserClient<Database>>;

let cached: BrowserClient | null = null;

/**
 * Browser Supabase client (singleton).
 *
 * Returns `null` when Supabase isn't configured so callers can render a demo
 * mode instead of the whole tree exploding on a missing env var. Every call
 * site must handle null — see `requireSupabaseBrowserClient` when you'd rather
 * fail loudly.
 */
export function getSupabaseBrowserClient(): BrowserClient | null {
  if (!isSupabaseConfigured) return null;
  if (cached) return cached;

  cached = createBrowserClient<Database>(env.supabaseUrl!, env.supabaseAnonKey!, {
    auth: {
      flowType: "pkce",
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  return cached;
}

export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    );
    this.name = "SupabaseNotConfiguredError";
  }
}

export function requireSupabaseBrowserClient(): BrowserClient {
  const client = getSupabaseBrowserClient();
  if (!client) throw new SupabaseNotConfiguredError();
  return client;
}
