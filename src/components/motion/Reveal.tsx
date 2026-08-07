"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

type Direction = "up" | "down" | "left" | "right" | "none";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds before the animation starts. */
  delay?: number;
  duration?: number;
  direction?: Direction;
  /** Travel distance in px. */
  distance?: number;
  /** Replay every time it scrolls into view. */
  repeat?: boolean;
  /** Fraction of the element that must be visible to trigger. */
  amount?: number;
  as?: "div" | "section" | "li" | "span" | "article" | "header" | "footer";
  blur?: boolean;
  scale?: boolean;
}

function offsetFor(direction: Direction, distance: number) {
  switch (direction) {
    case "up":
      return { y: distance, x: 0 };
    case "down":
      return { y: -distance, x: 0 };
    case "left":
      return { x: distance, y: 0 };
    case "right":
      return { x: -distance, y: 0 };
    default:
      return { x: 0, y: 0 };
  }
}

/**
 * Scroll-triggered entrance. The workhorse of the site — almost every section
 * is composed of these.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.9,
  direction = "up",
  distance = 44,
  repeat = false,
  amount = 0.25,
  as = "div",
  blur = true,
  scale = false,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once: !repeat, amount, margin: "0px 0px -80px 0px" });

  const MotionTag = motion[as] as typeof motion.div;

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const offset = offsetFor(direction, distance);

  return (
    <MotionTag
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      initial={{
        opacity: 0,
        ...offset,
        filter: blur ? "blur(8px)" : "blur(0px)",
        scale: scale ? 0.94 : 1,
      }}
      animate={
        inView
          ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)", scale: 1 }
          : undefined
      }
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
        filter: { duration: duration * 0.7, delay },
      }}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Parent that staggers its `<RevealItem>` children. Use for grids and lists
 * so cards cascade in rather than all appearing at once.
 */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  amount = 0.15,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  amount?: number;
  as?: "div" | "ul" | "section";
}) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount, margin: "0px 0px -60px 0px" });

  const MotionTag = motion[as] as typeof motion.div;

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  return (
    <MotionTag
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      variants={container}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
    >
      {children}
    </MotionTag>
  );
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 40, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as] as typeof motion.div;

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag className={cn(className)} variants={itemVariants}>
      {children}
    </MotionTag>
  );
}
