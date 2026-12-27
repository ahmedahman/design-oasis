"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

import { DEPTH } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

/**
 * Shows its child while a scroll progress value sits inside [from, to]: it
 * rises in just before `from` and lifts away just after `to`. Built for pinned
 * scroll stories, where several captions share one stage and take turns.
 *
 * A window that starts at 0 is already showing on arrival, and one that ends
 * at 1 stays — so the first caption never flashes in and the last never leaves
 * the stage empty.
 */
export function ScrollWindow({
  progress,
  from,
  to,
  fade = 0.06,
  className,
  children,
}: {
  progress: MotionValue<number>;
  from: number;
  to: number;
  fade?: number;
  className?: string;
  children: React.ReactNode;
}) {
  /* Keyframes always run the full 0…1, strictly increasing. Motion can hand a
     scroll-linked opacity to the browser's own animation engine, and there a
     keyframe list that stops short of either end is filled back toward the
     element's resting value — a caption that has faded out drifts back in. */
  const points: [number, number, number][] = [];
  if (from > 0) {
    points.push([0, 0, DEPTH.rise], [Math.max(0.0001, from - fade), 0, DEPTH.rise]);
  }
  points.push([Math.max(0, from), 1, 0]);
  if (to < 1) {
    points.push([to, 1, 0], [Math.min(0.9999, to + fade), 0, -DEPTH.rise], [1, 0, -DEPTH.rise]);
  } else {
    points.push([1, 1, 0]);
  }
  const unique = points.filter((point, i) => i === 0 || point[0] > points[i - 1][0]);
  const range = unique.map((point) => point[0]);
  const opacity = useTransform(
    progress,
    range,
    unique.map((point) => point[1]),
  );
  const y = useTransform(
    progress,
    range,
    unique.map((point) => point[2]),
  );
  // Hidden captions must not catch clicks meant for the one on show.
  const pointerEvents = useTransform(opacity, (v) => (v < 0.5 ? "none" : "auto"));

  return (
    <motion.div data-parallax className={cn(className)} style={{ opacity, y, pointerEvents }}>
      {children}
    </motion.div>
  );
}
