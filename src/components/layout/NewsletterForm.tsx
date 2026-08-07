"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { subscribeNewsletterAction } from "@/lib/actions/marketing";
import { cn } from "@/lib/utils";

function SubmitButton({ done }: { done: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || done}
      aria-label="Subscribe to the newsletter"
      className={cn(
        "absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full",
        "transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:opacity-70",
        done ? "bg-leaf-400 text-cream-50" : "bg-rose-500 text-cream-50 hover:bg-rose-400",
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : done ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <ArrowRight className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}

export function NewsletterForm({
  className,
  source = "footer",
}: {
  className?: string;
  source?: string;
}) {
  const [state, formAction] = useActionState(subscribeNewsletterAction, null);
  const succeeded = state?.ok === true;

  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success(state.data.message);
    else toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className={cn("relative", className)}>
      <input type="hidden" name="source" value={source} />
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        disabled={succeeded}
        aria-invalid={state?.ok === false || undefined}
        className={cn(
          "h-12 w-full rounded-full border border-cream-200/20 bg-cream-200/5 pl-5 pr-14 text-sm text-cream-100",
          "placeholder:text-cream-200/40",
          "transition-[border-color,background-color] duration-400",
          "focus:border-rose-400/60 focus:bg-cream-200/10 focus:outline-none",
          "disabled:opacity-60",
        )}
      />
      <SubmitButton done={succeeded} />

      {state?.ok === false && (
        <p role="alert" className="mt-2 px-1 text-xs text-rose-300">
          {state.error}
        </p>
      )}
    </form>
  );
}
