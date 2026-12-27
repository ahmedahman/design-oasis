"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { createContext, use, useRef } from "react";

import { DEPTH, SPRING } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

import { useReducedMotion } from "./use-reduced-motion";

type TiltValue = { x: MotionValue<number>; y: MotionValue<number> };
const TiltContext = createContext<TiltValue | null>(null);

/**
 * Leans its child toward the pointer, the way a mounted print or a sample board
 * moves when you pick it up and turn it to the light. Mouse only: on touch
 * there is no hover to lean toward, and a tilt that fires on tap is a jolt.
 *
 * Children can sit at different depths inside the frame with <TiltLayer>, and
 * <TiltGlare> adds a sheen that tracks the pointer. Both read the same springs,
 * so the whole object moves as one.
 */
export function Tilt({
  className,
  children,
  max = DEPTH.tilt,
  ...props
}: React.ComponentProps<"div"> & { max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // −1 … 1 across the element, sprung so it settles like something with mass.
  const x = useSpring(useMotionValue(0), SPRING.soft);
  const y = useSpring(useMotionValue(0), SPRING.soft);
  const rotateY = useTransform(x, (v) => v * max);
  const rotateX = useTransform(y, (v) => v * -max);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    y.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <TiltContext value={{ x, y }}>
      <motion.div
        ref={ref}
        className={cn("relative", className)}
        style={{ rotateX, rotateY, transformPerspective: DEPTH.perspective }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        {...(props as React.ComponentProps<typeof motion.div>)}
      >
        {children}
      </motion.div>
    </TiltContext>
  );
}

/**
 * Shifts against the tilt by `depth` px, so it reads as sitting behind the
 * frame — the photograph set back inside its mount.
 */
export function TiltLayer({
  className,
  children,
  depth = DEPTH.layer,
}: {
  className?: string;
  children: React.ReactNode;
  depth?: number;
}) {
  const tilt = use(TiltContext);
  const fallback = useMotionValue(0);
  const x = useTransform(tilt?.x ?? fallback, (v) => v * -depth);
  const y = useTransform(tilt?.y ?? fallback, (v) => v * -depth);
  return (
    <motion.div className={cn("h-full w-full", className)} style={{ x, y }}>
      {children}
    </motion.div>
  );
}

/** A soft highlight that follows the pointer across the surface. */
export function TiltGlare({ className }: { className?: string }) {
  const tilt = use(TiltContext);
  const fallback = useMotionValue(0);
  const gx = useTransform(tilt?.x ?? fallback, (v) => `${50 + v * 50}%`);
  const gy = useTransform(tilt?.y ?? fallback, (v) => `${50 + v * 50}%`);
  const opacity = useTransform(tilt?.x ?? fallback, (v) => Math.min(1, Math.abs(v) * 1.6));
  const background = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, color-mix(in srgb, var(--color-canvas) 24%, transparent), transparent 58%)`;
  return (
    <motion.div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 mix-blend-soft-light", className)}
      style={{ background, opacity }}
    />
  );
}
