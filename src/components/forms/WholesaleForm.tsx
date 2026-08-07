"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { submitWholesaleAction } from "@/lib/actions/marketing";
import { categories } from "@/lib/data/categories";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, FormError } from "@/components/ui/Field";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">
      Send enquiry
    </Button>
  );
}

export function WholesaleForm() {
  const [state, formAction] = useActionState(submitWholesaleAction, null);
  const [selected, setSelected] = useState<string[]>([]);

  const fieldError = (name: string) =>
    state?.ok === false ? state.fieldErrors?.[name]?.[0] : undefined;

  // React clears an uncontrolled form once the action resolves, so failed
  // submissions repopulate from the values the server echoed back.
  const kept = (name: string, fallback = "") =>
    (state?.ok === false ? state.values?.[name] : undefined) ?? fallback;

  const toggle = (slug: string) => {
    setSelected((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  };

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
        <h3 className="mt-5 font-display text-2xl text-ink-800">Enquiry received</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">
          {state.data.message}
        </p>
      </motion.div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state?.ok === false && <FormError message={state.error} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Your name"
          name="contactName"
          required
          autoComplete="name"
          error={fieldError("contactName")}
          defaultValue={kept("contactName")}
        />
        <Input
          label="Business name"
          name="businessName"
          required
          autoComplete="organization"
          error={fieldError("businessName")}
          defaultValue={kept("businessName")}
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
        <Input
          label="Phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+91 98765 43210"
          error={fieldError("phone")}
          defaultValue={kept("phone")}
        />
        <Input label="City" name="city" autoComplete="address-level2" error={fieldError("city")}
  defaultValue={kept("city")}
/>
        <Input
          label="Country"
          name="country"
          defaultValue={kept("country", "India")}
          autoComplete="country-name"
          error={fieldError("country")}
        />
      </div>

      {/* Categories — rendered as toggles, submitted as repeated inputs */}
      <fieldset>
        <legend className="text-[13px] font-medium text-ink-700">
          What are you interested in?
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        </legend>

        <div className="mt-2.5 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selected.includes(category.slug);
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => toggle(category.slug)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  active
                    ? "border-rose-500 bg-rose-500 text-cream-50"
                    : "border-border-soft text-ink-600 hover:border-ink-800/30 hover:bg-cream-100",
                )}
              >
                {category.name}
              </button>
            );
          })}
        </div>

        {selected.map((slug) => (
          <input key={slug} type="hidden" name="categories" value={slug} />
        ))}

        {fieldError("categories") && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
            {fieldError("categories")}
          </p>
        )}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Estimated quantity"
          name="estimatedQty"
          type="number"
          min={10}
          required
          placeholder="e.g. 100"
          hint="Minimum order is 10 units."
          error={fieldError("estimatedQty")}
          defaultValue={kept("estimatedQty")}
        />
        <Input
          label="Needed by (optional)"
          name="targetDate"
          type="date"
          error={fieldError("targetDate")}
          defaultValue={kept("targetDate")}
        />
      </div>

      <Textarea
        label="Anything else?"
        name="message"
        rows={4}
        placeholder="Custom colours, branding, packaging requirements, event dates…"
        error={fieldError("message")}
        defaultValue={kept("message")}
      />

      <SubmitButton />

      <p className="text-xs leading-relaxed text-ink-400">
        We reply to every enquiry within two working days with pricing, lead times and — if it
        helps — a sample.
      </p>
    </form>
  );
}
