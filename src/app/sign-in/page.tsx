import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignInForm } from "@/components/auth/SignInForm";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sign In",
  description: "Sign in to your Floral AI account to track orders and check out faster.",
  path: "/sign-in",
  noIndex: true,
});

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <AuthShell
      artSeed="auth-sign-in"
      title="Welcome back"
      subtitle="Sign in to track your orders, save addresses and check out in a couple of taps."
      footer={
        <>
          New here?{" "}
          <Link
            href={next ? `/sign-up?next=${encodeURIComponent(next)}` : "/sign-up"}
            className="link-underline font-medium text-rose-600"
          >
            Create an account
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error === "oauth"
            ? "We couldn't complete that sign-in. Please try again."
            : "Sign-in isn't available yet — Supabase hasn't been connected."}
        </div>
      )}

      <SignInForm next={next} />
    </AuthShell>
  );
}
