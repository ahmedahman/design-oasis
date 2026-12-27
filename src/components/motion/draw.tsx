"use client";

import { motion } from "motion/react";

import { TRANSITION, VIEWPORT } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

/**
 * A hairline that draws itself in when it enters view, the way a line goes down
 * on a drawing: from one end to the other, not faded up. Diagrams are built from
 * these so their connections arrive in reading order (stagger with `delay`).
 *
 * It takes its colour from `currentColor`, so the parent sets the ink. Under
 * reduced motion Motion skips the scale, and the line is simply there.
 */
export function DrawRule({
  axis = "x",
  from = "start",
  delay = 0,
  className,
}: {
  axis?: "x" | "y";
  /** Which end the line starts from. */
  from?: "start" | "end";
  delay?: number;
  className?: string;
}) {
  const horizontal = axis === "x";
  const origin = from === "start" ? 0 : 1;

  return (
    <motion.span
      aria-hidden
      className={cn("block bg-current", horizontal ? "h-px w-full" : "h-full w-px", className)}
      style={horizontal ? { originX: origin } : { originY: origin }}
      initial={horizontal ? { scaleX: 0 } : { scaleY: 0 }}
      whileInView={horizontal ? { scaleX: 1 } : { scaleY: 1 }}
      viewport={VIEWPORT}
      transition={{ ...TRANSITION.draw, delay }}
    />
  );
}
