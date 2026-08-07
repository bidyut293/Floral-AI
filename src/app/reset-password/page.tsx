import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/PasswordForms";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Set a New Password",
  description: "Choose a new password for your Floral AI account.",
  path: "/reset-password",
  noIndex: true,
});

/**
 * Reached via the emailed recovery link, which passes through /auth/callback
 * first — that exchanges the code for a session, so by the time this renders
 * the user is authenticated well enough to change their own password.
 */
export default function ResetPasswordPage() {
  return (
    <AuthShell
      artSeed="auth-reset"
      title="Set a new password"
      subtitle="Pick something you haven't used before. You'll stay signed in on this device."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
