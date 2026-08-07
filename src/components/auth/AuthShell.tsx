import Link from "next/link";
import { CrochetArt } from "@/components/art/CrochetArt";
import { Logo } from "@/components/layout/Logo";
import { Reveal } from "@/components/motion/Reveal";
import { isSupabaseConfigured } from "@/lib/env";

/**
 * Split layout shared by every auth page: form on the left, an oversized
 * illustration on the right that's hidden on small screens.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  artSeed = "auth",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  artSeed?: string;
}) {
  return (
    <div className="grid min-h-[calc(100dvh-72px)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>

          <Reveal direction="up" distance={24}>
            <h1 className="mt-8 font-display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold leading-tight tracking-[-0.03em] text-ink-900 lg:mt-0">
              {title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-500">{subtitle}</p>
          </Reveal>

          {!isSupabaseConfigured && (
            <div className="mt-6 rounded-xl border border-marigold-300/60 bg-marigold-300/15 px-4 py-3 text-xs leading-relaxed text-ink-600">
              <strong className="font-semibold">Accounts aren&rsquo;t connected yet.</strong> Add
              your Supabase URL and anon key (see <code>.env.example</code>) to enable sign-in. The
              rest of the site — browsing and checkout — works without it.
            </div>
          )}

          <Reveal delay={0.12} className="mt-8">
            {children}
          </Reveal>

          {footer && (
            <Reveal delay={0.2}>
              <div className="mt-7 text-center text-sm text-ink-500">{footer}</div>
            </Reveal>
          )}

          <p className="mt-10 text-center text-xs text-ink-400">
            <Link href="/" className="link-underline">
              ← Back to Floral AI
            </Link>
          </p>
        </div>
      </div>

      {/* Art panel */}
      <div className="relative hidden overflow-hidden bg-cream-200 lg:block">
        <div className="absolute inset-0">
          <CrochetArt
            art={{ kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] }}
            seed={artSeed}
            className="size-full object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/25 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="font-display text-3xl leading-tight text-cream-50">
            &ldquo;It looks handmade in the best possible way.&rdquo;
          </p>
          <p className="mt-3 text-sm text-cream-200/70">
            Ananya R. — Bengaluru, on the Scarlet Dozen
          </p>
        </div>
      </div>
    </div>
  );
}
