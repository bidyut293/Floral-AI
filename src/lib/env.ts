import { z } from "zod";

/**
 * Environment access with explicit, non-throwing degradation.
 *
 * The site is designed to boot and be fully browsable with *no* env vars set —
 * that keeps local development and preview deploys friction-free. Features
 * that genuinely need a backend check `isSupabaseConfigured` and fall back to
 * a clearly-labelled demo mode rather than crashing.
 */

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().or(z.literal("")),
  NEXT_PUBLIC_PAYMENTS_MODE: z.enum(["mock", "live"]).optional(),
});

// Next.js inlines `process.env.NEXT_PUBLIC_*` only for statically-analysable
// member expressions, so these must be written out in full.
const parsedPublic = publicSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_PAYMENTS_MODE: process.env.NEXT_PUBLIC_PAYMENTS_MODE,
});

if (!parsedPublic.success && process.env.NODE_ENV === "development") {
  console.warn(
    "[floral-ai] Some public env vars are malformed and will be ignored:",
    parsedPublic.error.flatten().fieldErrors,
  );
}

const publicEnv = parsedPublic.success ? parsedPublic.data : {};

export const env = {
  siteUrl: publicEnv.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supabaseUrl: publicEnv.NEXT_PUBLIC_SUPABASE_URL || null,
  supabaseAnonKey: publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY || null,
  paymentsMode: publicEnv.NEXT_PUBLIC_PAYMENTS_MODE ?? "mock",
} as const;

/** True when both the URL and anon key are present. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);

/** Server-only. Returns null when unset so callers degrade instead of throwing. */
export function getServiceRoleKey(): string | null {
  if (typeof window !== "undefined") {
    throw new Error("getServiceRoleKey() must never be called in the browser.");
  }
  return process.env.SUPABASE_SERVICE_ROLE_KEY || null;
}
