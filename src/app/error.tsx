"use client";

import { useEffect } from "react";
import { RefreshCw, Home } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site";

/**
 * Route-level error boundary.
 *
 * Shows a recoverable message rather than a blank page, and never renders the
 * raw error text — that can contain internals. The digest is surfaced so a
 * customer can quote it to us when reporting the problem.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[floral-ai:route-error]", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-center justify-center py-20 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-rose-50">
        <RefreshCw className="size-7 text-rose-500" aria-hidden="true" />
      </div>

      <h1 className="mt-7 font-display text-[clamp(1.7rem,4vw,2.6rem)] font-semibold tracking-[-0.03em] text-ink-900">
        Something came undone
      </h1>

      <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-500">
        An unexpected error stopped this page from loading. It&rsquo;s almost certainly on our end
        — try again, and if it keeps happening let us know.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset} size="lg">
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <ButtonLink href="/" variant="outline" size="lg">
          <Home className="size-4" aria-hidden="true" />
          Back home
        </ButtonLink>
      </div>

      {error.digest && (
        <p className="mt-8 text-xs text-ink-400">
          Reference: <code className="rounded bg-cream-200 px-1.5 py-0.5">{error.digest}</code>
        </p>
      )}

      <p className="mt-3 text-xs text-ink-400">
        Still stuck?{" "}
        <a href={`mailto:${siteConfig.contact.email}`} className="link-underline text-rose-600">
          {siteConfig.contact.email}
        </a>
      </p>
    </div>
  );
}
