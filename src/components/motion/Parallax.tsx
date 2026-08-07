"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface ParallaxProps {
  children: React.ReactNode;
  className?: string;
  /** Negative moves against the scroll (feels "further away"). */
  speed?: number;
  direction?: "vertical" | "horizontal";
  /** Adds a slight scale-up as the element travels through the viewport. */
  zoom?: boolean;
  rotate?: number;
}

/** Depth cue: shifts content at a different rate to the page scroll. */
export function Parallax({
  children,
  className,
  speed = 0.25,
  direction = "vertical",
  zoom = false,
  rotate = 0,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Spring-smoothed so the movement doesn't tick with the scroll events.
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.35 });

  const distance = speed * 220;
  const translate = useTransform(smooth, [0, 1], [distance, -distance]);
  const scale = useTransform(smooth, [0, 0.5, 1], [1, zoom ? 1.12 : 1, 1]);
  const rotation = useTransform(smooth, [0, 1], [rotate, -rotate]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={cn("will-change-transform", className)}
      style={{
        ...(direction === "vertical" ? { y: translate } : { x: translate }),
        scale: zoom ? scale : undefined,
        rotate: rotate ? rotation : undefined,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Pins a section and scrubs its children horizontally as the user scrolls
 * down — the "scroll sideways" effect used on the categories rail.
 */
export function HorizontalScroll({
  children,
  className,
  /** Total travel as a fraction of the track width. */
  travel = 0.72,
}: {
  children: React.ReactNode;
  className?: string;
  travel?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], ["0%", `-${travel * 100}%`]);

  if (prefersReduced) {
    return (
      <div className={cn("overflow-x-auto", className)}>
        <div className="flex gap-6">{children}</div>
      </div>
    );
  }

  return (
    <section ref={ref} className={cn("relative h-[280vh]", className)}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x }} className="flex gap-8 will-change-transform">
          {children}
        </motion.div>
      </div>
    </section>
  );
}

/**
 * Scales and fades a block as it leaves the viewport — gives stacked sections
 * a sense of receding into the background.
 */
export function ScrollFade({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.6, 1], [1, 1, 0.93]);
  const opacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 1, 0]);

  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div ref={ref} style={{ scale, opacity }} className={cn("will-change-transform", className)}>
      {children}
    </motion.div>
  );
}
