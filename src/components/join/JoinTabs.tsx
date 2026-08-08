"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Briefcase, Check, Clock, GraduationCap, IndianRupee, MapPin } from "lucide-react";
import { workRoles, workshops } from "@/lib/data/join";
import { cn, formatPrice } from "@/lib/utils";
import { ApplicationForm } from "@/components/forms/ApplicationForm";

type Track = "work" | "learn";

const TABS: { id: Track; label: string; icon: typeof Briefcase; blurb: string }[] = [
  {
    id: "work",
    label: "Work with us",
    icon: Briefcase,
    blurb: "Make for us from home, help run workshops, or get orders out the door.",
  },
  {
    id: "learn",
    label: "Learn with us",
    icon: GraduationCap,
    blurb: "Small workshops, online and in person. No experience needed.",
  },
];

export function JoinTabs({ initialTrack = "work" }: { initialTrack?: Track }) {
  const [track, setTrack] = useState<Track>(initialTrack);
  const [selected, setSelected] = useState<string | undefined>(undefined);

  const choose = (slug: string) => {
    setSelected(slug);
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Ways to join"
        className="mx-auto grid max-w-2xl grid-cols-2 gap-2 rounded-full bg-cream-200/70 p-1.5"
      >
        {TABS.map((tab) => {
          const active = tab.id === track;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => {
                setTrack(tab.id);
                setSelected(undefined);
              }}
              className={cn(
                "relative flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition-colors duration-300",
                active ? "text-cream-50" : "text-ink-600 hover:text-ink-900",
              )}
            >
              {active && (
                <motion.span
                  layoutId="join-tab"
                  className="absolute inset-0 -z-10 rounded-full bg-ink-800"
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <tab.icon className="size-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <p className="mx-auto mt-4 max-w-md text-center text-sm text-ink-500">
        {TABS.find((tab) => tab.id === track)?.blurb}
      </p>

      {/* Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={track}
          id={`panel-${track}`}
          role="tabpanel"
          aria-labelledby={`tab-${track}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12"
        >
          {track === "work" ? (
            <div className="grid gap-5 md:grid-cols-2">
              {workRoles.map((role, index) => (
                <motion.article
                  key={role.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "flex flex-col rounded-[var(--radius-card)] border p-6 transition-all duration-500",
                    selected === role.slug
                      ? "border-rose-400 bg-rose-50/40 shadow-[var(--shadow-lift)]"
                      : "border-border-soft bg-cream-100 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-ink-800 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                      {role.type}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-ink-400">
                      <MapPin className="size-3" aria-hidden="true" />
                      {role.location}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl text-ink-900">{role.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{role.summary}</p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">
                        You&rsquo;d be
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {role.responsibilities.map((item) => (
                          <li key={item} className="flex gap-2 text-[13px] leading-snug text-ink-600">
                            <Check className="mt-0.5 size-3 shrink-0 text-rose-400" aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">
                        We&rsquo;re after
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {role.looking.map((item) => (
                          <li key={item} className="flex gap-2 text-[13px] leading-snug text-ink-600">
                            <Check className="mt-0.5 size-3 shrink-0 text-leaf-400" aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-soft pt-4">
                    <p className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-800">
                      <IndianRupee className="size-3.5 text-rose-500" aria-hidden="true" />
                      {role.pay}
                    </p>
                    <button
                      type="button"
                      onClick={() => choose(role.slug)}
                      className="rounded-full bg-rose-500 px-4 py-2 text-xs font-medium text-cream-50 transition-colors hover:bg-rose-600"
                    >
                      Apply for this
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {workshops.map((workshop, index) => (
                <motion.article
                  key={workshop.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "flex flex-col rounded-[var(--radius-card)] border p-6 transition-all duration-500",
                    selected === workshop.slug
                      ? "border-rose-400 bg-rose-50/40 shadow-[var(--shadow-lift)]"
                      : "border-border-soft bg-cream-100 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-leaf-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
                      {workshop.level}
                    </span>
                    <span className="rounded-full border border-border-soft px-2.5 py-1 text-[10px] text-ink-500">
                      {workshop.format}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl text-ink-900">{workshop.title}</h3>

                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-400">
                    <Clock className="size-3" aria-hidden="true" />
                    {workshop.duration}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-ink-500">{workshop.summary}</p>

                  <ul className="mt-4 space-y-1.5">
                    {workshop.includes.map((item) => (
                      <li key={item} className="flex gap-2 text-[13px] leading-snug text-ink-600">
                        <Check className="mt-0.5 size-3 shrink-0 text-rose-400" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 rounded-xl bg-cream-200/70 px-4 py-2.5 text-[13px] text-ink-600">
                    {workshop.outcome}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border-soft pt-4">
                    <p className="flex items-baseline gap-2">
                      <span className="font-display text-2xl text-ink-900">
                        {formatPrice(workshop.price)}
                      </span>
                      {workshop.compareAtPrice && (
                        <span className="text-xs text-ink-400 line-through">
                          {formatPrice(workshop.compareAtPrice)}
                        </span>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => choose(workshop.slug)}
                      className="rounded-full bg-rose-500 px-4 py-2 text-xs font-medium text-cream-50 transition-colors hover:bg-rose-600"
                    >
                      Request a place
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Form */}
      <div id="apply" className="mt-20 scroll-mt-28">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center font-display text-3xl text-ink-900">
            {track === "work" ? "Apply to work with us" : "Book your place"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-center text-sm text-ink-500">
            {track === "work"
              ? "No CV needed. Tell us what you can make and how much time you have."
              : "Tell us where you're starting from and we'll put you in the right group."}
          </p>

          <div className="mt-8 rounded-[var(--radius-card)] bg-cream-100 p-6 sm:p-8">
            {/* Remount on track change so defaults and state reset cleanly. */}
            <ApplicationForm key={track} track={track} defaultOption={selected} />
          </div>
        </div>
      </div>
    </div>
  );
}
