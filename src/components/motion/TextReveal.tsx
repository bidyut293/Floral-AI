"use client";

import { useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

interface TextRevealProps {
  text: string;
  className?: string;
  /** Word-level reads better for headlines; char-level for short labels. */
  splitBy?: "word" | "char";
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  once?: boolean;
}

/**
 * Splits a string and animates each piece up from behind a clipping mask, so
 * the words appear to rise out of the line rather than just fading.
 *
 * The whole string is kept in a visually-hidden element for screen readers and
 * for anything scraping the page, because the split spans are marked
 * aria-hidden — otherwise assistive tech reads the headline letter by letter.
 */
export function TextReveal({
  text,
  className,
  splitBy = "word",
  delay = 0,
  stagger = 0.045,
  as = "h2",
  once = true,
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once, amount: 0.4 });

  const pieces = useMemo(
    () => (splitBy === "word" ? text.split(" ") : Array.from(text)),
    [text, splitBy],
  );

  const Tag = as;
  const MotionTag = motion[as] as typeof motion.h2;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  const piece: Variants = {
    hidden: { y: "110%", opacity: 0, rotate: 4 },
    visible: {
      y: "0%",
      opacity: 1,
      rotate: 0,
      transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <MotionTag
      ref={ref as React.Ref<HTMLHeadingElement>}
      className={cn(className)}
      variants={container}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {pieces.map((chunk, index) => (
          <span
            key={`${chunk}-${index}`}
            // overflow-clip is what creates the mask the words rise out of.
            className="inline-block overflow-hidden align-bottom pb-[0.12em]"
          >
            <motion.span variants={piece} className="inline-block will-change-transform">
              {chunk === " " ? " " : chunk}
              {splitBy === "word" && index < pieces.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </span>
    </MotionTag>
  );
}

/**
 * Renders a headline where selected words carry a different style — used for
 * the gradient-accented words in section titles.
 */
export function TextRevealMixed({
  segments,
  className,
  delay = 0,
  stagger = 0.045,
  as = "h2",
}: {
  segments: { text: string; className?: string }[];
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });

  const plain = segments.map((segment) => segment.text).join(" ");
  const Tag = as;
  const MotionTag = motion[as] as typeof motion.h2;

  if (prefersReduced) {
    return (
      <Tag className={className}>
        {segments.map((segment, index) => (
          <span key={index} className={segment.className}>
            {segment.text}
            {index < segments.length - 1 ? " " : ""}
          </span>
        ))}
      </Tag>
    );
  }

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  const piece: Variants = {
    hidden: { y: "110%", opacity: 0 },
    visible: { y: "0%", opacity: 1, transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } },
  };

  let wordIndex = 0;

  return (
    <MotionTag
      ref={ref as React.Ref<HTMLHeadingElement>}
      className={cn(className)}
      variants={container}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
    >
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {segments.map((segment, segmentIndex) =>
          segment.text.split(" ").map((word) => {
            wordIndex += 1;
            return (
              <span
                key={`${segmentIndex}-${wordIndex}`}
                className="inline-block overflow-hidden align-bottom pb-[0.12em]"
              >
                <motion.span
                  variants={piece}
                  className={cn("inline-block will-change-transform", segment.className)}
                >
                  {word}
                  {" "}
                </motion.span>
              </span>
            );
          }),
        )}
      </span>
    </MotionTag>
  );
}
