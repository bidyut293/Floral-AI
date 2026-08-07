"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, Eye, EyeOff, MailCheck } from "lucide-react";
import { signUpAction } from "@/lib/actions/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input, Checkbox, FormError } from "@/components/ui/Field";
import { GoogleButton } from "./GoogleButton";

/** Live requirement checklist — mirrors the rules in lib/validation.ts. */
const RULES = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "One number", test: (value: string) => /[0-9]/.test(value) },
];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} disabled={!isSupabaseConfigured} className="w-full">
      Create account
    </Button>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(signUpAction, null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const fieldError = (name: string) =>
    state?.ok === false ? state.fieldErrors?.[name]?.[0] : undefined;

  // React clears an uncontrolled form once the action resolves, so failed
  // submissions repopulate from the values the server echoed back.
  const kept = (name: string, fallback = "") =>
    (state?.ok === false ? state.values?.[name] : undefined) ?? fallback;

  // Email confirmation is on: tell them to go check their inbox.
  if (state?.ok && state.data.needsConfirmation) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[var(--radius-card)] border border-leaf-200 bg-leaf-100/60 p-7 text-center"
      >
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-leaf-400">
          <MailCheck className="size-7 text-cream-50" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-display text-xl text-ink-800">Check your inbox</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-600">
          We&rsquo;ve sent you a confirmation link. Click it and you&rsquo;ll be signed in
          automatically.
        </p>
        <Link href="/sign-in" className="link-underline mt-5 inline-block text-sm text-rose-600">
          Back to sign in
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <GoogleButton next={next} />

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border-soft" />
        <span className="text-[11px] uppercase tracking-[0.16em] text-ink-400">or</span>
        <span className="h-px flex-1 bg-border-soft" />
      </div>

      <form action={formAction} className="space-y-4">
        {state?.ok === false && <FormError message={state.error} />}

        <Input
          label="Full name"
          name="fullName"
          required
          autoComplete="name"
          placeholder="Your name"
          error={fieldError("fullName")}
          defaultValue={kept("fullName")}
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          error={fieldError("email")}
          defaultValue={kept("email")}
        />

        <div>
          <div className="relative">
            <Input
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              error={fieldError("password")}
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-[34px] grid size-8 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-cream-200 hover:text-ink-600"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {password.length > 0 && (
            <motion.ul
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
              className="mt-2.5 grid gap-1 overflow-hidden sm:grid-cols-2"
            >
              {RULES.map((rule) => {
                const passed = rule.test(password);
                return (
                  <li
                    key={rule.label}
                    className={cn(
                      "flex items-center gap-1.5 text-[11px] transition-colors duration-300",
                      passed ? "text-leaf-500" : "text-ink-400",
                    )}
                  >
                    <Check
                      className={cn("size-3 transition-opacity", passed ? "opacity-100" : "opacity-30")}
                      aria-hidden="true"
                    />
                    {rule.label}
                  </li>
                );
              })}
            </motion.ul>
          )}
        </div>

        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          required
          autoComplete="new-password"
          placeholder="••••••••"
          error={fieldError("confirmPassword")}
        />

        <Checkbox
          name="acceptTerms"
          required
          error={fieldError("acceptTerms")}
          label={
            <>
              I agree to the{" "}
              <Link href="/privacy" className="link-underline text-rose-600">
                privacy policy
              </Link>{" "}
              and terms of sale.
            </>
          }
        />

        <SubmitButton />
      </form>
    </div>
  );
}
