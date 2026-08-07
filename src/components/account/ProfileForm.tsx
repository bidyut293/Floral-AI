"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { updateProfileAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";
import { Input, FormError } from "@/components/ui/Field";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} size="lg">
      Save changes
    </Button>
  );
}

export function ProfileForm({
  defaultName,
  defaultPhone,
  email,
}: {
  defaultName: string;
  defaultPhone: string;
  email: string;
}) {
  const [state, formAction] = useActionState(updateProfileAction, null);

  useEffect(() => {
    if (state?.ok) toast.success("Profile updated");
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      {state?.ok === false && <FormError message={state.error} />}

      <Input
        label="Full name"
        name="fullName"
        defaultValue={defaultName}
        required
        autoComplete="name"
        error={state?.ok === false ? state.fieldErrors?.fullName?.[0] : undefined}
      />

      <Input
        label="Phone"
        name="phone"
        type="tel"
        defaultValue={defaultPhone}
        autoComplete="tel"
        placeholder="+91 98765 43210"
      />

      <Input
        label="Email address"
        value={email}
        disabled
        readOnly
        hint="Contact us if you need to change the email on your account."
      />

      <SaveButton />
    </form>
  );
}
