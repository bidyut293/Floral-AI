"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "dark";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-rose-500 text-cream-50 hover:bg-rose-600 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)]",
  secondary:
    "bg-cream-200 text-ink-800 hover:bg-cream-300 shadow-[var(--shadow-soft)]",
  outline:
    "border border-ink-800/20 text-ink-800 hover:border-ink-800/50 hover:bg-cream-100",
  ghost: "text-ink-700 hover:bg-cream-200/70",
  dark: "bg-ink-800 text-cream-50 hover:bg-ink-900 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)]",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px] gap-1.5",
  md: "h-11 px-6 text-sm gap-2",
  lg: "h-14 px-9 text-[15px] gap-2.5",
};

const BASE = cn(
  "relative inline-flex items-center justify-center rounded-full font-medium tracking-tight",
  "transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55",
  // The sheen sweeps across on hover.
  "overflow-hidden isolate",
);

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  /** Renders a spinner and blocks interaction. */
  loading?: boolean;
  /** Disables the hover sheen for low-contrast variants. */
  sheen?: boolean;
}

function Sheen() {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 translate-x-[-120%] skew-x-12",
        "bg-gradient-to-r from-transparent via-white/25 to-transparent",
        "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
        "group-hover/btn:translate-x-[120%]",
      )}
    />
  );
}

export interface ButtonProps
  extends CommonProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className, children, loading, sheen = true, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn("group/btn", BASE, VARIANTS[variant], SIZES[size], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {sheen && <Sheen />}
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});

export interface ButtonLinkProps
  extends CommonProps,
    Omit<React.ComponentProps<typeof Link>, "children" | "className"> {}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  sheen = true,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn("group/btn", BASE, VARIANTS[variant], SIZES[size], className)}
      {...props}
    >
      {sheen && <Sheen />}
      {children}
    </Link>
  );
}
