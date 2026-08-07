import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { AccountNav } from "@/components/account/AccountNav";
import { PageHeader } from "@/components/layout/PageHeader";

/**
 * Guards the whole /account subtree.
 *
 * Middleware already redirects unauthenticated requests, but that runs on the
 * edge and can be bypassed by a misconfigured matcher — so the check is
 * repeated here, where the data actually gets read.
 */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <div className="container-page py-20">
        <PageHeader
          title="Accounts aren't set up yet"
          description="Connect Supabase to enable sign-in, order history and saved addresses. Everything else on the site works without it."
          crumbs={[{ name: "Account", href: "/account" }]}
        />
        <div className="mt-4 rounded-[var(--radius-card)] border border-marigold-300/60 bg-marigold-300/15 p-6 text-sm leading-relaxed text-ink-600">
          <p className="font-medium text-ink-800">To turn this on:</p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5">
            <li>
              Create a project at <code>supabase.com</code>.
            </li>
            <li>
              Run <code>supabase/migrations/0001_init.sql</code> in the SQL editor.
            </li>
            <li>
              Copy <code>.env.example</code> to <code>.env.local</code> and fill in your project
              URL and anon key.
            </li>
            <li>Restart the dev server.</li>
          </ol>
        </div>
      </div>
    );
  }

  const { user, profile } = await getCurrentProfile();
  if (!user) redirect("/sign-in?next=/account");

  return (
    <div className="container-page py-14 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <AccountNav
          name={profile?.full_name ?? user.email?.split("@")[0] ?? "there"}
          email={user.email ?? ""}
        />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
