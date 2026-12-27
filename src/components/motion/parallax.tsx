"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { DEPTH } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

/**
 * Moves its child at a different rate from the page while it crosses the
 * viewport, so it reads as sitting nearer or further than the surface around
 * it. Positive `depth` comes forward (travels faster than the scroll);
 * negative sits back.
 *
 * Scroll-linked, not timed, so there is no transition to configure — the
 * visitor's own scroll is the clock. Under reduced motion the CSS in
 * globals.css pins every `[data-parallax]` flat.
 */
export function Parallax({
  className,
  children,
  depth = DEPTH.near,
  ...props
}: React.ComponentProps<"div"> & { depth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [depth, -depth]);

  return (
    <motion.div
      ref={ref}
      data-parallax
      className={cn(className)}
      style={{ y }}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/**
 * A drawing lifted off the table: the child starts tipped back toward the
 * horizontal, as if lying flat on a desk, and rises to face the visitor as it
 * reaches the middle of the viewport. Made for plans and drawings — anything
 * an architect would actually lay flat.
 */
export function Unfold({
  className,
  children,
  angle = DEPTH.unfold,
  ...props
}: React.ComponentProps<"div"> & { angle?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [angle, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

  return (
    <motion.div
      ref={ref}
      data-parallax
      className={cn("origin-bottom", className)}
      style={{ rotateX, scale, transformPerspective: DEPTH.perspective }}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/**
 * For a full-bleed cover photograph: as the page scrolls away from it, the
 * photograph sinks more slowly than its frame, so the frame reads as an
 * opening and the view as something beyond it. Fill the frame with this, and
 * put the image inside.
 *
 * Overscans by exactly the travel, so the top edge never comes away.
 */
export function ParallaxCover({
  className,
  children,
  depth = DEPTH.image * 2,
}: {
  className?: string;
  children: React.ReactNode;
  depth?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", `${(depth / 2) * 100}%`]);

  return (
    <div ref={ref} className={cn("absolute inset-0 overflow-hidden", className)}>
      <motion.div data-parallax className="absolute inset-0" style={{ y, scale: 1 + depth }}>
        {children}
      </motion.div>
    </div>
  );
}
