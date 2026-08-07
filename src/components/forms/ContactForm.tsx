"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { submitContactAction } from "@/lib/actions/marketing";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, FormError } from "@/components/ui/Field";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">
      Send message
    </Button>
  );
}

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactAction, null);

  const fieldError = (name: string) =>
    state?.ok === false ? state.fieldErrors?.[name]?.[0] : undefined;

  // React clears an uncontrolled form once the action resolves, so failed
  // submissions repopulate from the values the server echoed back.
  const kept = (name: string, fallback = "") =>
    (state?.ok === false ? state.values?.[name] : undefined) ?? fallback;

  if (state?.ok) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[var(--radius-card)] border border-leaf-200 bg-leaf-100/60 p-8 text-center"
      >
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-leaf-400">
          <Check className="size-7 text-cream-50" aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-display text-2xl text-ink-800">Message sent</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">
          {state.data.message}
        </p>
      </motion.div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state?.ok === false && <FormError message={state.error} />}

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Your name"
          name="name"
          required
          autoComplete="name"
          error={fieldError("name")}
          defaultValue={kept("name")}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          error={fieldError("email")}
          defaultValue={kept("email")}
        />
      </div>

      <Input
        label="Subject"
        name="subject"
        placeholder="Custom order, a question about sizing…"
        error={fieldError("subject")}
        defaultValue={kept("subject")}
      />

      <Textarea
        label="Message"
        name="message"
        required
        rows={6}
        placeholder="Tell us what you're after and we'll come back to you."
        error={fieldError("message")}
        defaultValue={kept("message")}
      />

      <SubmitButton />
    </form>
  );
}
