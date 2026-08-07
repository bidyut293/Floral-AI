"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Clock, Pause, Play } from "lucide-react";
import { CrochetArt } from "@/components/art/CrochetArt";
import { cn } from "@/lib/utils";
import type { ProcessVideo } from "@/types/catalog";

/**
 * Plays a real clip when one exists, and otherwise renders an animated stitch
 * loop over the step's artwork.
 *
 * The fallback is deliberately *animated* rather than a dead play button: the
 * page still communicates "this is a process video" before any footage has
 * been shot. Drop files into public/media and set `src` in lib/data/process.ts
 * to switch a step over.
 */

/** A hook pulling loops of yarn — drawn with an animated dash offset. */
function StitchLoop({ className }: { className?: string }) {
  const prefersReduced = useReducedMotion();

  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true" fill="none">
      <path
        d="M10 76 q14 -34 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"
        stroke="rgba(253,250,245,0.85)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="260"
        style={
          prefersReduced
            ? { strokeDashoffset: 0 }
            : { animation: "stitch-draw 3.2s cubic-bezier(0.16,1,0.3,1) infinite" }
        }
      />
      <path
        d="M10 96 q14 -34 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"
        stroke="rgba(253,250,245,0.4)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="260"
        style={
          prefersReduced
            ? { strokeDashoffset: 0 }
            : { animation: "stitch-draw 3.2s cubic-bezier(0.16,1,0.3,1) 0.45s infinite" }
        }
      />
      {/* Hook */}
      <motion.g
        animate={prefersReduced ? undefined : { x: [0, 168, 0], y: [0, 0, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
      >
        <rect x="18" y="24" width="5" height="40" rx="2.5" fill="rgba(253,250,245,0.9)" />
        <path
          d="M20.5 64 q9 6 1 12"
          stroke="rgba(253,250,245,0.9)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </motion.g>

      <style>{`
        @keyframes stitch-draw {
          0%   { stroke-dashoffset: 260; }
          55%  { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -260; }
        }
      `}</style>
    </svg>
  );
}

export function VideoCard({
  step,
  className,
  showStepNumber = true,
}: {
  step: ProcessVideo;
  className?: string;
  showStepNumber?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const hasVideo = Boolean(step.src) && !failed;

  const toggle = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (video.paused) {
        await video.play();
        setPlaying(true);
      } else {
        video.pause();
        setPlaying(false);
      }
    } catch {
      // Autoplay policies or a missing file — fall back to the illustration
      // rather than leaving a broken control on screen.
      setFailed(true);
      setPlaying(false);
    }
  };

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[var(--radius-card)] bg-ink-800 shadow-[var(--shadow-lift)]",
        className,
      )}
    >
      <div className="relative aspect-4/5 overflow-hidden">
        {hasVideo ? (
          <video
            ref={videoRef}
            src={step.src!}
            playsInline
            muted
            loop
            preload="metadata"
            onError={() => setFailed(true)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="size-full object-cover"
          />
        ) : (
          <>
            <CrochetArt
              art={step.posterArt}
              seed={`process-${step.slug}`}
              className="size-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/30 to-ink-900/10"
            />
            <StitchLoop className="absolute inset-x-0 top-1/2 mx-auto w-3/4 -translate-y-1/2 opacity-80" />
          </>
        )}

        {hasVideo && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-transparent to-transparent"
          />
        )}

        {/* Play / pause */}
        {hasVideo && (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? `Pause: ${step.title}` : `Play: ${step.title}`}
            className={cn(
              "absolute inset-0 grid place-items-center transition-colors duration-300",
              "focus-visible:bg-ink-900/20",
            )}
          >
            <motion.span
              whileHover={{ scale: 1.09 }}
              whileTap={{ scale: 0.94 }}
              className={cn(
                "grid size-16 place-items-center rounded-full bg-cream-50/95 text-ink-800 shadow-[var(--shadow-float)]",
                "transition-opacity duration-300",
                playing && "opacity-0 group-hover:opacity-100",
              )}
            >
              {playing ? (
                <Pause className="size-6" aria-hidden="true" />
              ) : (
                <Play className="ml-1 size-6 fill-current" aria-hidden="true" />
              )}
            </motion.span>
          </button>
        )}

        {showStepNumber && (
          <span className="absolute left-4 top-4 grid size-9 place-items-center rounded-full bg-cream-50/95 font-display text-sm font-semibold text-ink-800">
            {step.step}
          </span>
        )}

        <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-ink-900/60 px-2.5 py-1 text-[11px] font-medium text-cream-100 backdrop-blur-sm">
          <Clock className="size-3" aria-hidden="true" />
          {step.durationLabel}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="font-display text-xl leading-tight text-cream-50">{step.title}</h3>
          {!hasVideo && (
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-cream-200/60">
              Film coming soon
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
