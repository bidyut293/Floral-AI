import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata: Metadata = {
  title: "Your Profile",
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ "password-updated"?: string }>;
}) {
  const [{ user, profile }, params] = await Promise.all([getCurrentProfile(), searchParams]);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink-900">Your profile</h1>
      <p className="mt-2 text-sm text-ink-500">
        Keep these up to date so orders reach you without a hitch.
      </p>

      {params["password-updated"] && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-leaf-200 bg-leaf-100/60 px-4 py-3 text-sm text-leaf-600"
        >
          Your password has been updated.
        </p>
      )}

      <div className="mt-8 max-w-lg">
        <ProfileForm
          defaultName={profile?.full_name ?? ""}
          defaultPhone={profile?.phone ?? ""}
          email={user?.email ?? ""}
        />
      </div>
    </div>
  );
}
