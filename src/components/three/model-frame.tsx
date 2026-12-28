"use client";

import { motion, useScroll, type MotionValue, type UseScrollOptions } from "motion/react";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/components/motion";
import { TRANSITION } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

import { useWebGLSupport } from "./use-webgl-support";

/** What a frame hands the scene it renders. */
export type ModelSceneProps = {
  /** 0 → 1 as the frame scrolls in; 1 is the finished state the poster shows. */
  progress: MotionValue<number>;
  /** False while the frame is off screen: the scene should stop its loop. */
  active: boolean;
  /** Call once the scene has drawn, so the poster can go. */
  onReady: () => void;
};

type Poster = { src: string; width: number; height: number };

/**
 * A small live model set in the page, behind a still of its finished state.
 *
 * The poster paints first and is all most of the page's life needs. The scene
 * is mounted only when the frame comes near the viewport, only on a device
 * cleared for WebGL, and never under reduced motion — there the poster is
 * the model. Once mounted it stays, but its loop stops whenever the frame is
 * off screen, so a page of models costs one model at a time.
 *
 * `children` is a render prop rather than a component so the caller can load
 * its scene through `next/dynamic` and three.js stays out of the page bundle.
 */
export function ModelFrame({
  poster,
  narrow,
  alt,
  offset = ["start end", "center center"],
  className,
  children,
}: {
  poster: Poster;
  /** A second still for screens under the `lg` breakpoint, when the frame changes shape there. */
  narrow?: Poster;
  alt: string;
  /** When progress runs 0 → 1, as Motion scroll offsets. */
  offset?: UseScrollOptions["offset"];
  /** Sets the frame's size and aspect ratio. */
  className?: string;
  children: (props: ModelSceneProps) => React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const support = useWebGLSupport();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });

  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          approach.disconnect();
        }
      },
      { rootMargin: "60% 0px" },
    );
    const visible = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    approach.observe(el);
    visible.observe(el);
    return () => {
      approach.disconnect();
      visible.disconnect();
    };
  }, []);

  const live = near && support === "ok" && !reduced;

  const common = { alt, sizes: "(max-width: 1024px) 100vw, 50vw" } as const;
  const { props: still } = getImageProps({ ...common, ...poster });
  const small = narrow ? getImageProps({ ...common, ...narrow }).props : null;

  return (
    <div
      ref={ref}
      className={cn("relative select-none", className)}
      data-model-frame=""
      data-model-ready={ready ? "" : undefined}
    >
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: ready ? 0 : 1 }}
        transition={TRANSITION.reveal}
      >
        <picture>
          {small && <source media="(max-width: 1023px)" srcSet={small.srcSet} />}
          <img {...still} alt={alt} className="h-full w-full object-contain" />
        </picture>
      </motion.div>

      {live && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={TRANSITION.reveal}
          aria-hidden
        >
          {children({ progress: scrollYProgress, active, onReady: () => setReady(true) })}
        </motion.div>
      )}
    </div>
  );
}
