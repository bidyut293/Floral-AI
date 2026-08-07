"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LogOut, Package, User } from "lucide-react";
import { signOutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", label: "Profile", icon: User },
  { href: "/account/orders", label: "Orders", icon: Package },
];

export function AccountNav({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();

  return (
    <aside>
      <div className="rounded-[var(--radius-card)] bg-cream-100 p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-rose-500 font-display text-lg text-cream-50">
            {name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-800">{name}</p>
            <p className="truncate text-xs text-ink-400">{email}</p>
          </div>
        </div>
      </div>

      <nav className="mt-4" aria-label="Account">
        <ul className="space-y-1">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors duration-300",
                    active ? "text-rose-700" : "text-ink-600 hover:bg-cream-200/70",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="account-nav-active"
                      className="absolute inset-0 -z-10 rounded-xl bg-rose-50"
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <link.icon className="size-4" aria-hidden="true" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <form action={signOutAction} className="mt-4 border-t border-border-soft pt-4">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ink-500 transition-colors duration-300 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </form>
      </nav>
    </aside>
  );
}
