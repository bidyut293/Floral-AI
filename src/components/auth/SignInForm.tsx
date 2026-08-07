"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { signInAction } from "@/lib/actions/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input, FormError } from "@/components/ui/Field";
import { GoogleButton } from "./GoogleButton";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} disabled={!isSupabaseConfigured} className="w-full">
      Sign in
    </Button>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(signInAction, null);
  const [showPassword, setShowPassword] = useState(false);

  const fieldError = (name: string) =>
    state?.ok === false ? state.fieldErrors?.[name]?.[0] : undefined;

  // React clears an uncontrolled form once the action resolves, so failed
  // submissions repopulate from the values the server echoed back.
  const kept = (name: string, fallback = "") =>
    (state?.ok === false ? state.values?.[name] : undefined) ?? fallback;

  return (
    <div className="space-y-6">
      <GoogleButton next={next} />

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border-soft" />
        <span className="text-[11px] uppercase tracking-[0.16em] text-ink-400">or</span>
        <span className="h-px flex-1 bg-border-soft" />
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next ?? "/account"} />

        {state?.ok === false && <FormError message={state.error} />}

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

        <div className="relative">
          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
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

        <div className="flex justify-end">
          <Link href="/forgot-password" className="link-underline text-xs text-ink-500">
            Forgot your password?
          </Link>
        </div>

        <SubmitButton />
      </form>
    </div>
  );
}
