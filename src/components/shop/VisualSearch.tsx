"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, ImageUp, Loader2, RotateCcw, ShieldCheck, X } from "lucide-react";
import {
  extractPalette,
  loadImageFromFile,
  matchProducts,
  type Swatch,
  type VisualMatch,
} from "@/lib/visual-search";
import { categories } from "@/lib/data/categories";
import { cn } from "@/lib/utils";
import { ProductCard } from "./ProductCard";
import { Button } from "@/components/ui/Button";

type Status = "idle" | "reading" | "ready" | "error";

/**
 * "Search by photo" panel.
 *
 * The image is read into a canvas in the browser and never leaves the device —
 * see `lib/visual-search.ts`. Results are ranked by perceptual colour
 * similarity, which the copy is explicit about.
 */
export function VisualSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [palette, setPalette] = useState<Swatch[]>([]);
  const [matches, setMatches] = useState<VisualMatch[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const reset = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setStatus("idle");
    setError(null);
    setPreview(null);
    setPalette([]);
    setMatches([]);
    setCategory(null);
  }, []);

  // Release the object URL when the panel unmounts.
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handleFile = useCallback(async (file: File) => {
    setStatus("reading");
    setError(null);

    try {
      const image = await loadImageFromFile(file);

      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = image.src;
      setPreview(image.src);

      const extracted = await extractPalette(image, 6);
      if (extracted.length === 0) {
        throw new Error("We couldn't read any colour from that image. Try a clearer photo.");
      }

      setPalette(extracted);
      setMatches(matchProducts(extracted, { categorySlug: null, limit: 12 }));
      setStatus("ready");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Something went wrong reading that image.");
    }
  }, []);

  // Re-rank without re-reading the file when the category filter changes.
  useEffect(() => {
    if (palette.length === 0) return;
    setMatches(matchProducts(palette, { categorySlug: category, limit: 12 }));
  }, [category, palette]);

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label="Search by photo">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-0 top-10 mx-auto flex max-w-5xl flex-col overflow-hidden rounded-t-[2rem] bg-cream-50 shadow-[var(--shadow-float)] sm:inset-6 sm:top-16 sm:rounded-[2rem]"
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border-soft px-6 py-5 sm:px-8">
              <div>
                <h2 className="font-display text-2xl text-ink-900">Search by photo</h2>
                <p className="mt-1 max-w-lg text-sm text-ink-500">
                  Upload any picture — a dress, a room, a bouquet you liked — and we&rsquo;ll find
                  the pieces closest to its colours.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close photo search"
                className="grid size-10 shrink-0 place-items-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-800"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {status === "idle" || status === "error" ? (
                <div className="mx-auto max-w-xl">
                  <label
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-card)]",
                      "border-2 border-dashed px-8 py-16 text-center transition-all duration-400",
                      dragging
                        ? "border-rose-400 bg-rose-50/60"
                        : "border-border-soft bg-cream-100 hover:border-clay-300 hover:bg-cream-200/60",
                    )}
                  >
                    <input
                      ref={inputRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void handleFile(file);
                        // Allow re-selecting the same file.
                        event.target.value = "";
                      }}
                    />

                    <motion.span
                      animate={{ y: dragging ? -6 : 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="grid size-16 place-items-center rounded-full bg-rose-50 text-rose-500"
                    >
                      <ImageUp className="size-7" aria-hidden="true" />
                    </motion.span>

                    <p className="mt-5 font-display text-xl text-ink-800">
                      Drop a photo here, or choose one
                    </p>
                    <p className="mt-1.5 text-sm text-ink-500">JPG, PNG or WebP · up to 12MB</p>

                    <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink-800 px-5 py-2.5 text-sm font-medium text-cream-50">
                      <Camera className="size-4" aria-hidden="true" />
                      Choose a photo
                    </span>
                  </label>

                  {error && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                    >
                      {error}
                    </p>
                  )}

                  <p className="mt-6 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-ink-400">
                    <ShieldCheck className="mt-px size-3.5 shrink-0 text-leaf-400" aria-hidden="true" />
                    Your photo is read in your browser and never uploaded to us or anyone else.
                  </p>
                </div>
              ) : status === "reading" ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <Loader2 className="size-8 animate-spin text-rose-500" aria-hidden="true" />
                  <p className="mt-4 text-sm text-ink-500">Reading the colours in your photo…</p>
                </div>
              ) : (
                <div>
                  {/* Photo + extracted palette */}
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                    {preview && (
                      // eslint-disable-next-line @next/next/no-img-element -- blob: URL from a local file, not a remote asset
                      <img
                        src={preview}
                        alt="The photo you uploaded"
                        className="h-40 w-40 shrink-0 rounded-2xl object-cover shadow-[var(--shadow-soft)]"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400">
                        Colours we found
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {palette.map((swatch) => (
                          <div key={swatch.hex} className="flex items-center gap-2">
                            <span
                              className="size-8 rounded-lg ring-1 ring-ink-800/10"
                              style={{ backgroundColor: swatch.hex }}
                              title={swatch.hex}
                            />
                            <span className="font-mono text-[10px] uppercase text-ink-400">
                              {Math.round(swatch.weight * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCategory(null)}
                          aria-pressed={category === null}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-xs transition-all duration-300",
                            category === null
                              ? "border-rose-500 bg-rose-500 text-cream-50"
                              : "border-border-soft text-ink-600 hover:border-ink-800/30",
                          )}
                        >
                          All categories
                        </button>
                        {categories.map((item) => (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => setCategory(item.slug)}
                            aria-pressed={category === item.slug}
                            className={cn(
                              "rounded-full border px-3.5 py-1.5 text-xs transition-all duration-300",
                              category === item.slug
                                ? "border-rose-500 bg-rose-500 text-cream-50"
                                : "border-border-soft text-ink-600 hover:border-ink-800/30",
                            )}
                          >
                            {item.name}
                          </button>
                        ))}
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          reset();
                          inputRef.current?.click();
                        }}
                        className="mt-4"
                      >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        Try a different photo
                      </Button>
                    </div>
                  </div>

                  {/* Results */}
                  <div className="mt-8 border-t border-border-soft pt-6">
                    <p className="text-sm text-ink-500" aria-live="polite">
                      {matches.length} closest {matches.length === 1 ? "match" : "matches"} by colour
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                      {matches.map((match, index) => (
                        <motion.div
                          key={match.product.slug}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: Math.min(index * 0.04, 0.4),
                            duration: 0.5,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="relative"
                        >
                          <span className="absolute -top-2 left-2 z-10 inline-flex items-center gap-1.5 rounded-full bg-ink-800 px-2.5 py-1 text-[10px] font-semibold text-cream-50 shadow-sm">
                            <span
                              className="size-2 rounded-full ring-1 ring-cream-50/40"
                              style={{ backgroundColor: match.closestHex }}
                            />
                            {match.score}% match
                          </span>
                          <ProductCard
                            product={match.product}
                            sizes="(max-width: 640px) 50vw, 25vw"
                          />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
