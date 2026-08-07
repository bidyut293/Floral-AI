"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { motion } from "motion/react";
import { MailCheck } from "lucide-react";
import { forgotPasswordAction, resetPasswordAction } from "@/lib/actions/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input, FormError } from "@/components/ui/Field";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} disabled={!isSupabaseConfigured} className="w-full">
      {label}
    </Button>
  );
}

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, null);

  // Always the same response whether or not the address exists — telling the
  // caller would let anyone probe for registered emails.
  if (state?.ok) {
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
          If that address has an account, a password reset link is on its way. It expires in an
          hour.
        </p>
        <Link href="/sign-in" className="link-underline mt-5 inline-block text-sm text-rose-600">
          Back to sign in
        </Link>
      </motion.div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.ok === false && <FormError message={state.error} />}

      <Input
        label="Email address"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        error={state?.ok === false ? state.fieldErrors?.email?.[0] : undefined}
      />

      <SubmitButton label="Send reset link" />
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, null);

  const fieldError = (name: string) =>
    state?.ok === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <form action={formAction} className="space-y-4">
      {state?.ok === false && <FormError message={state.error} />}

      <Input
        label="New password"
        name="password"
        type="password"
        required
        autoComplete="new-password"
        placeholder="••••••••"
        hint="At least 8 characters, with upper and lowercase letters and a number."
        error={fieldError("password")}
      />

      <Input
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        required
        autoComplete="new-password"
        placeholder="••••••••"
        error={fieldError("confirmPassword")}
      />

      <SubmitButton label="Update password" />
    </form>
  );
}
