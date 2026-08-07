import Image from "next/image";
import { cn } from "@/lib/utils";

/** "Pratima Samanta" → "PS". Falls back to a single letter for one-word names. */
function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase();
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase();
}

interface AvatarProps {
  name: string;
  /** Path under /public. When absent, a monogram is drawn instead. */
  image?: string | null;
  /** Rendered diameter in px. */
  size?: number;
  /** Ring / monogram colour. Defaults to the brand rose. */
  accent?: string;
  className?: string;
}

/**
 * Person avatar.
 *
 * Renders a photo when one exists and a monogram when it doesn't, so the team
 * section looks intentional before any photography is shot rather than showing
 * a broken image or a grey placeholder.
 */
export function Avatar({
  name,
  image,
  size = 96,
  accent = "#c92a43",
  className,
}: AvatarProps) {
  const initials = initialsFrom(name);

  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full",
        "ring-2 ring-offset-2 ring-offset-cream-50",
        className,
      )}
      style={{
        width: size,
        height: size,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- CSS custom property
        ["--tw-ring-color" as any]: `${accent}40`,
        background: image
          ? undefined
          : `radial-gradient(circle at 30% 25%, ${accent}26, ${accent}0d 60%), var(--color-cream-200)`,
      }}
    >
      {image ? (
        <Image
          src={image}
          alt={`${name}, Floral AI`}
          width={size}
          height={size}
          className="size-full object-cover"
        />
      ) : (
        <>
          {/* Stitch texture, so the monogram matches the rest of the artwork. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14'%3E%3Cpath d='M2 7 q5 -6 10 0' fill='none' stroke='%23b3835c' stroke-width='1.2' stroke-linecap='round'/%3E%3C/svg%3E\")",
              backgroundRepeat: "repeat",
            }}
          />
          <span
            aria-hidden="true"
            className="relative font-display font-semibold leading-none"
            style={{ color: accent, fontSize: size * 0.36 }}
          >
            {initials}
          </span>
          <span className="sr-only">{name}</span>
        </>
      )}
    </span>
  );
}
