"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ExternalLink, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WatchVideo } from "@/lib/data/watch";

/**
 * Lightweight YouTube embed.
 *
 * Renders only a thumbnail until clicked, so visiting the page doesn't load
 * YouTube's player (~1MB of JS) or set any cookies for every visitor. On click
 * it swaps in a youtube-nocookie iframe.
 *
 * If the thumbnail 404s — the video went private or was deleted — the card
 * degrades to a plain link out rather than showing a broken image.
 */
export function YouTubeLite({ video, className }: { video: WatchVideo; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;

  return (
    <figure
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-cream-100 shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]",
        className,
      )}
    >
      <div className="relative aspect-video overflow-hidden bg-ink-800">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : thumbFailed ? (
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 grid place-items-center gap-2 bg-ink-800 p-6 text-center text-cream-100"
          >
            <ExternalLink className="mx-auto size-6" aria-hidden="true" />
            <span className="text-sm">
              This video is no longer available here — watch it on YouTube
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play: ${video.title} by ${video.channel}`}
            className="absolute inset-0 h-full w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail, intentionally unoptimised so no request is proxied through us */}
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              onError={() => setThumbFailed(true)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-transparent to-transparent"
            />
            <motion.span
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream-50/95 text-ink-800 shadow-[var(--shadow-float)]"
            >
              <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
            </motion.span>
          </button>
        )}
      </div>

      <figcaption className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base leading-snug text-ink-900">{video.title}</h3>

        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-500">{video.note}</p>

        <a
          href={video.channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-400 transition-colors hover:text-rose-600"
        >
          Video by <span className="font-medium">{video.channel}</span>
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
