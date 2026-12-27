"use client";

import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils/cn";

/**
 * A strip wider than the page that slides sideways as the page scrolls past it,
 * so vertical scrolling walks along it, like walking along a wall of pinned-up
 * prints. It travels exactly its own overflow: the first frame starts at the
 * left edge and the last one arrives at the right edge as the strip leaves view.
 * Frames come in from the right as they arrive, so each reveals on entry.
 *
 * Under reduced motion, and below the large breakpoint, the strip holds still
 * and scrolls by hand instead. On a phone a swipe is the natural gesture, and
 * six frames tied to a short page would race past.
 */
export function DriftRow({
  className,
  trackClassName,
  children,
}: {
  className?: string;
  /** Spacing and padding for the row itself (gap, gutters). */
  trackClassName?: string;
  children: React.ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const travel = useMotionValue(0);
  // How far through its scroll range the strip already is with the page at the
  // top. A strip near the top of a page starts part-way in; counting from here
  // means it always starts at rest, with its first frame against the edge.
  const start = useMotionValue(0);

  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const x = useTransform(() => {
    const from = start.get();
    const progress = Math.max(0, (scrollYProgress.get() - from) / (1 - from));
    return -progress * travel.get();
  });

  useEffect(() => {
    const el = track.current;
    const parent = frame.current;
    if (!el || !parent) return;
    const measure = () => {
      travel.set(Math.max(0, el.scrollWidth - parent.clientWidth));
      const top = parent.getBoundingClientRect().top + window.scrollY;
      const range = parent.offsetHeight + window.innerHeight;
      start.set(Math.min(0.9, Math.max(0, (window.innerHeight - top) / range)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(parent);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [travel, start]);

  return (
    <div
      ref={frame}
      className={cn(
        "overflow-hidden motion-reduce:overflow-x-auto max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto",
        className,
      )}
    >
      <motion.div
        ref={track}
        data-parallax
        className={cn("flex w-max max-lg:transform-none!", trackClassName)}
        style={{ x }}
      >
        {children}
      </motion.div>
    </div>
  );
}
