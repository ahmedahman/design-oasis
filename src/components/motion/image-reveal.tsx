"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { DEPTH, TRANSITION, VIEWPORT } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

/**
 * A clip-path wipe from the bottom while the image inside scales 1.08 → 1, so
 * the photograph *settles* rather than fading in. Then, while it crosses the
 * viewport, the image drifts inside its frame — the frame is a window and the
 * photograph sits some way behind it.
 *
 * This is the single pattern most responsible for how expensive the site feels.
 * Every project image, hero still and editorial photo goes through it.
 *
 * Four layers, and the split matters: IntersectionObserver computes its ratio
 * AFTER clipping, so an element that starts at `inset(100%)` reports a ratio of
 * zero and can never satisfy `viewport.amount` — it hides itself from its own
 * trigger. The observed element therefore carries no clip; the clip sits on a
 * child, which inherits the variant state. The depth drift is a fourth layer of
 * its own, because a scroll-linked transform and a variant transform on one
 * element would fight over the same property.
 */
export function ImageReveal({
  className,
  children,
  delay = 0,
  depth = DEPTH.image,
  ...props
}: React.ComponentProps<"div"> & {
  delay?: number;
  /** Fraction of the frame's height the image drifts through. 0 holds it still. */
  depth?: number;
}) {
  const transition = { ...TRANSITION.reveal, delay };
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Overscan by exactly the drift, so no edge of the frame is ever uncovered.
  const travel = `${(depth / 2) * 100}%`;
  const y = useTransform(scrollYProgress, [0, 1], [`-${travel}`, travel]);

  return (
    <motion.div
      ref={ref}
      className={cn("overflow-hidden", className)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      <motion.div
        data-reveal
        className="h-full w-full"
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)" },
          visible: { clipPath: "inset(0% 0% 0% 0%)", transition },
        }}
      >
        <motion.div
          data-reveal
          className="h-full w-full"
          variants={{
            hidden: { scale: 1.08 },
            visible: { scale: 1, transition },
          }}
        >
          <motion.div
            data-parallax
            className="relative h-full w-full"
            style={{ y, scale: 1 + depth }}
          >
            {children}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
