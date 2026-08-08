"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { submitApplicationAction } from "@/lib/actions/marketing";
import { applicationOptions } from "@/lib/data/join";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea, FormError } from "@/components/ui/Field";

const SKILL_OPTIONS = [
  { value: "none", label: "Never tried crochet" },
  { value: "beginner", label: "Beginner — a few basic stitches" },
  { value: "intermediate", label: "Intermediate — I finish projects" },
  { value: "advanced", label: "Advanced — I could teach it" },
];

function SubmitButton({ track }: { track: "work" | "learn" }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">
      {track === "work" ? "Send application" : "Request a place"}
    </Button>
  );
}

export function ApplicationForm({
  track,
  defaultOption,
}: {
  track: "work" | "learn";
  defaultOption?: string;
}) {
  const [state, formAction] = useActionState(submitApplicationAction, null);
  const options = applicationOptions(track);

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
        <h3 className="mt-5 font-display text-2xl text-ink-800">
          {track === "work" ? "Application received" : "You're on the list"}
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">
          {state.data.message}
        </p>
      </motion.div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="track" value={track} />

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${track}-website`}>Website</label>
        <input id={`${track}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state?.ok === false && <FormError message={state.error} />}

      <Select
        label={track === "work" ? "Which role?" : "Which workshop?"}
        name="optionSlug"
        required
        options={options}
        defaultValue={kept("optionSlug", defaultOption ?? options[0]?.value ?? "")}
        error={fieldError("optionSlug")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Your name"
          name="fullName"
          required
          autoComplete="name"
          defaultValue={kept("fullName")}
          error={fieldError("fullName")}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={kept("email")}
          error={fieldError("email")}
        />
        <Input
          label="Phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+91 98765 43210"
          defaultValue={kept("phone")}
          error={fieldError("phone")}
        />
        <Input
          label="City"
          name="city"
          autoComplete="address-level2"
          defaultValue={kept("city")}
          error={fieldError("city")}
        />
      </div>

      <Select
        label="How much crochet have you done?"
        name="skill"
        required
        options={SKILL_OPTIONS}
        defaultValue={kept("skill", "none")}
        hint={
          track === "learn"
            ? "Be honest — we group people by level so nobody feels lost or bored."
            : undefined
        }
        error={fieldError("skill")}
      />

      <Input
        label={track === "work" ? "Availability" : "When suits you?"}
        name="availability"
        placeholder={
          track === "work" ? "e.g. 10 hours a week, weekday evenings" : "e.g. weekends, evenings"
        }
        defaultValue={kept("availability")}
        error={fieldError("availability")}
      />

      {track === "work" && (
        <Input
          label="Portfolio or Instagram (optional)"
          name="portfolioUrl"
          type="url"
          placeholder="https://instagram.com/yourwork"
          hint="Even a few phone photos of things you've made helps."
          defaultValue={kept("portfolioUrl")}
          error={fieldError("portfolioUrl")}
        />
      )}

      <Textarea
        label={track === "work" ? "Tell us about yourself" : "Anything we should know?"}
        name="message"
        rows={4}
        placeholder={
          track === "work"
            ? "What you've made, what you're good at, why this appeals to you…"
            : "What you're hoping to learn, anything that would help us teach you better…"
        }
        defaultValue={kept("message")}
        error={fieldError("message")}
      />

      <input type="hidden" name="country" value="India" />

      <SubmitButton track={track} />

      <p className="text-xs leading-relaxed text-ink-400">
        {track === "work"
          ? "We reply to every application within a week, whether or not it's a yes."
          : "No payment now — we'll email you dates and a payment link once a place is confirmed."}
      </p>
    </form>
  );
}
