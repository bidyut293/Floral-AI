/**
 * Turns anything that can go wrong into a message a customer can act on.
 *
 * Raw Supabase/Postgres errors leak schema details and read like stack traces,
 * so every user-facing surface funnels through here.
 */

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
      /**
       * The values the user submitted, echoed back.
       *
       * React resets an uncontrolled form once its action resolves, so without
       * this a validation error would blank every field the customer had just
       * filled in. Forms feed these into `defaultValue` to survive the reset.
       */
      values?: Record<string, string>;
    };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  error: string,
  fieldErrors?: Record<string, string[]>,
  values?: Record<string, string>,
): ActionResult<never> {
  return { ok: false, error, fieldErrors, values };
}

/**
 * Collects a form's text values so they can be echoed back on failure.
 * Skips React's internal `$ACTION_*` fields and anything sensitive.
 */
export function echoValues(formData: FormData, omit: string[] = []): Record<string, string> {
  const skip = new Set(["password", "confirmPassword", "items", ...omit]);
  const values: Record<string, string> = {};

  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string") continue;
    if (key.startsWith("$ACTION") || skip.has(key)) continue;
    values[key] = value;
  }

  return values;
}

/** Supabase Auth error messages → friendlier copy. */
const AUTH_MESSAGES: Record<string, string> = {
  "Invalid login credentials": "That email and password combination doesn't match an account.",
  "Email not confirmed": "Please confirm your email address first — check your inbox for the link.",
  "User already registered": "An account with this email already exists. Try signing in instead.",
  "Password should be at least 6 characters": "Please choose a password of at least 8 characters.",
  "Email rate limit exceeded": "Too many emails sent just now. Please wait a few minutes and retry.",
  "For security purposes, you can only request this after 60 seconds":
    "Please wait a minute before requesting another email.",
  "Signups not allowed for this instance": "New sign-ups are currently disabled.",
  "Token has expired or is invalid": "That link has expired. Please request a new one.",
  "New password should be different from the old password":
    "Please choose a password you haven't used before.",
};

/** Postgres error codes → friendlier copy. */
const PG_CODE_MESSAGES: Record<string, string> = {
  "23505": "That record already exists.",
  "23503": "Something referenced here no longer exists. Please refresh and try again.",
  "23514": "Some of those values aren't valid. Please check and try again.",
  "42501": "You don't have permission to do that.",
  PGRST116: "We couldn't find what you were looking for.",
  PGRST301: "Your session has expired. Please sign in again.",
};

function hasCode(error: unknown): error is { code: string } {
  return typeof error === "object" && error !== null && "code" in error;
}

function hasMessage(error: unknown): error is { message: string } {
  return typeof error === "object" && error !== null && "message" in error;
}

export function toUserMessage(
  error: unknown,
  fallback = "Something went wrong on our end. Please try again.",
): string {
  if (!error) return fallback;

  if (hasCode(error)) {
    const mapped = PG_CODE_MESSAGES[String(error.code)];
    if (mapped) return mapped;
  }

  if (hasMessage(error)) {
    const { message } = error;

    const exact = AUTH_MESSAGES[message];
    if (exact) return exact;

    // Some Supabase messages carry a suffix (e.g. rate limits with a duration).
    const prefixMatch = Object.keys(AUTH_MESSAGES).find((key) => message.startsWith(key));
    if (prefixMatch) return AUTH_MESSAGES[prefixMatch]!;

    if (/fetch failed|network|ECONNREFUSED|ETIMEDOUT/i.test(message)) {
      return "We couldn't reach our servers. Check your connection and try again.";
    }

    // Only surface short, already-human messages verbatim.
    if (message.length < 120 && !message.includes("{") && !/^[a-z_]+\./.test(message)) {
      return message;
    }
  }

  return fallback;
}

/** Logs with enough context to find it later, without leaking to the client. */
export function logError(scope: string, error: unknown, context?: Record<string, unknown>) {
  const payload = {
    scope,
    message: hasMessage(error) ? error.message : String(error),
    code: hasCode(error) ? error.code : undefined,
    ...context,
  };
  console.error(`[floral-ai:${scope}]`, payload);
}
