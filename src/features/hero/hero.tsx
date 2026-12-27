"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

import { ColumnRules } from "@/components/chrome/column-rules";
import { Container } from "@/components/layout/container";
import { ScrollWindow, useReducedMotion } from "@/components/motion";
import { TRANSITION } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

import { createHeroInput } from "./scenes/maquette/maquette";
import { BEATS, formatHour, hourAt } from "./scenes/maquette/timeline";
import { useWebGLSupport } from "./use-webgl-support";

/* three.js lands in its own chunk, fetched only once the poster is on screen
   and the device has been cleared as capable. */
const HeroScene = dynamic(() => import("./hero-scene").then((m) => m.HeroScene), {
  ssr: false,
});

export type HeroBeat = {
  /** "01", "02"… — the sheet number, drawn beside the rail. */
  index: string;
  label: string;
  /** Rendered in the display face. The first beat's is the page h1. */
  lines: readonly string[];
  body?: string;
};

type HeroProps = {
  beats: readonly [HeroBeat, HeroBeat, HeroBeat];
  eyebrow: string;
  /** Rendered as the first beat's heading, so the h1 is in the server HTML. */
  heading: React.ReactNode;
  /** Where "skip" goes: the first section after the hero. */
  skipTo: string;
  poster: { wide: string; tall: string; alt: string };
};

/**
 * The hero is a model on a table.
 *
 * A study villa stands on its plinth in a dark studio. Scrolling turns it,
 * runs a dawn-to-dusk sun study across it, lifts its storeys apart into an
 * exploded view, and ends inside the upper living room with the lamps on.
 * Dragging turns the turntable, with weight, and it drifts home when let go.
 *
 * The section is three-and-a-bit screens tall; the scene is `fixed` inside it
 * and the captions are `sticky`, so both hold still while the scroll drives
 * them. `clip-path: inset(0)` clips the fixed layer to the section, so the
 * page below rises over the scene rather than the scene vanishing.
 *
 * A poster paints first — a still of the opening shot, framed identically —
 * and the live scene fades in over it once it has drawn. If WebGL is refused
 * the poster simply stays; the captions still change with scroll.
 */
export function Hero({ beats, eyebrow, heading, skipTo, poster }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const support = useWebGLSupport();
  const reduced = useReducedMotion();
  const input = useRef(createHeroInput());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Give the poster a frame to paint before three.js is fetched.
  const [mountScene, setMountScene] = useState(false);
  useEffect(() => {
    if (support !== "ok") return;
    const id = window.setTimeout(() => setMountScene(true), 120);
    return () => window.clearTimeout(id);
  }, [support]);

  const [sceneReady, setSceneReady] = useState(false);
  const [hasTurned, setHasTurned] = useState(false);

  // Stop the render loop entirely once the hero is off screen.
  const [active, setActive] = useState(true);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The pointer leans the camera a few degrees, wherever it is on the page.
  useEffect(() => {
    function move(event: PointerEvent) {
      input.current.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      input.current.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [input]);

  // The turntable.
  const drag = useRef({ x: 0, t: 0 });
  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!sceneReady) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    input.current.dragging = true;
    input.current.velocity = 0;
    drag.current = { x: event.clientX, t: performance.now() };
    document.body.setAttribute("data-dragging", "");
    if (!hasTurned) setHasTurned(true);
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!input.current.dragging) return;
    const now = performance.now();
    const dx = event.clientX - drag.current.x;
    const dt = Math.max(1, now - drag.current.t) / 1000;
    const step = dx * 0.0065;
    input.current.drag += step;
    input.current.velocity = step / dt;
    input.current.lastInteraction = now;
    drag.current = { x: event.clientX, t: now };
  }
  function onPointerUp() {
    if (!input.current.dragging) return;
    input.current.dragging = false;
    input.current.lastInteraction = performance.now();
    document.body.removeAttribute("data-dragging");
  }

  const interactive = support === "ok" && sceneReady;

  // Art-directed poster: the wide frame sets the model right of the headline,
  // the tall one lifts it into the top half — the same framing the live
  // camera uses, so the crossfade between them is invisible.
  // Eager + high priority rather than `preload`: a preload hint would fetch
  // both crops, when the <picture> only ever needs one.
  const common = {
    alt: poster.alt,
    sizes: "100vw",
    loading: "eager",
    fetchPriority: "high",
  } as const;
  const { props: wide } = getImageProps({ ...common, src: poster.wide, width: 2400, height: 1350 });
  const { props: tall } = getImageProps({ ...common, src: poster.tall, width: 1080, height: 1920 });

  return (
    <section
      ref={sectionRef}
      className="bg-dark text-light relative h-[320svh] [clip-path:inset(0)]"
      data-cursor-theme="dark"
      data-header-theme="dark"
    >
      {/* The stage. Fixed, clipped to the section by its clip-path. */}
      <div
        className={cn(
          "fixed inset-0 z-0 touch-pan-y select-none",
          interactive && "cursor-grab [body[data-dragging]_&]:cursor-grabbing",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        {...(interactive ? { "data-cursor-drag": true, "data-cursor-label": "Drag to turn" } : {})}
      >
        <picture>
          <source media="(min-aspect-ratio: 23/20)" srcSet={wide.srcSet} />
          <source srcSet={tall.srcSet} />
          <img {...tall} alt={poster.alt} className="absolute inset-0 h-full w-full object-cover" />
        </picture>

        {mountScene && (
          <AnimatePresence>
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: sceneReady ? 1 : 0 }}
              transition={TRANSITION.reveal}
            >
              <HeroScene
                progress={scrollYProgress}
                input={input}
                reduced={reduced}
                active={active}
                onReady={() => setSceneReady(true)}
              />
            </motion.div>
          </AnimatePresence>
        )}

        <div className="shadow-scene-vignette pointer-events-none absolute inset-0" aria-hidden />
        <div className="bg-hero-scrim pointer-events-none absolute inset-0" aria-hidden />
      </div>

      {/* The captions, held on screen while the section scrolls past. */}
      <div className="pointer-events-none sticky top-0 z-10 h-svh">
        <ColumnRules />

        <Container className="relative grid h-full items-end pb-16 md:pb-20">
          <div className="grid [grid-template-areas:'stack'] *:self-end *:[grid-area:stack]">
            <ScrollWindow progress={scrollYProgress} from={BEATS[0].from} to={BEATS[0].to}>
              <p className="mb-7 flex items-center gap-4 text-[10px] tracking-[0.2em] uppercase">
                <span aria-hidden className="bg-lime h-px w-10 shrink-0" />
                {eyebrow}
              </p>
              {heading}
            </ScrollWindow>

            {beats.slice(1).map((beat, i) => (
              <ScrollWindow
                key={beat.index}
                progress={scrollYProgress}
                from={BEATS[i + 1].from}
                to={BEATS[i + 1].to}
                className="max-w-3xl"
              >
                <p className="mb-7 flex items-center gap-4 text-[10px] tracking-[0.2em] uppercase">
                  <span aria-hidden className="bg-lime h-px w-10 shrink-0" />
                  <span className="text-lime tabular-nums">{beat.index}</span>
                  {beat.label}
                </p>
                <p className="font-display text-[clamp(2.25rem,5.6vw,5.25rem)] leading-[0.98] tracking-tight">
                  {beat.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
                {beat.body && (
                  <p className="text-light/75 mt-6 max-w-md text-base leading-relaxed">
                    {beat.body}
                  </p>
                )}
              </ScrollWindow>
            ))}
          </div>
        </Container>

        <ProgressRail progress={scrollYProgress} beats={beats} skipTo={skipTo} />

        <div className="right-gutter absolute bottom-16 hidden flex-col items-end gap-5 md:bottom-20 lg:flex">
          <AnimatePresence>
            {interactive && !hasTurned && (
              <motion.p
                className="text-light/85 flex items-center gap-2.5 text-[10px] tracking-[0.2em] uppercase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={TRANSITION.standard}
              >
                <span aria-hidden>&#8596;</span>
                Drag to turn the model
              </motion.p>
            )}
          </AnimatePresence>
          <TitleBlock progress={scrollYProgress} />
        </div>
      </div>
    </section>
  );
}

/**
 * The scroll position drawn as a dimension line down the right edge: a lime
 * run filling between end ticks, with the three beats marked as sheet numbers.
 */
function ProgressRail({
  progress,
  beats,
  skipTo,
}: {
  progress: MotionValue<number>;
  beats: readonly HeroBeat[];
  skipTo: string;
}) {
  return (
    <div className="right-gutter absolute top-1/2 hidden h-[38svh] -translate-y-1/2 md:block">
      <div className="relative h-full w-px bg-white/20">
        <motion.div
          className="bg-lime absolute inset-x-0 top-0 h-full origin-top"
          style={{ scaleY: progress }}
        />
        <span aria-hidden className="absolute top-0 -left-1.5 h-px w-3.5 bg-white/50" />
        <span aria-hidden className="absolute bottom-0 -left-1.5 h-px w-3.5 bg-white/50" />
        {beats.map((beat, i) => (
          <span
            key={beat.index}
            className="text-light/60 absolute right-4 -translate-y-1/2 text-[10px] tracking-[0.2em] tabular-nums"
            style={{ top: `${BEATS[i].from * 100}%` }}
          >
            {beat.index}
          </span>
        ))}
      </div>
      <a
        href={skipTo}
        className="text-light/60 hover:text-lime pointer-events-auto absolute top-full right-0 mt-6 text-[10px] tracking-[0.2em] whitespace-nowrap uppercase transition-colors"
      >
        Skip &#8595;
      </a>
    </div>
  );
}

/**
 * A drawing's title block, bottom right. The sun-study time is live: it is
 * written to the DOM directly on scroll rather than through state, so the
 * hero never re-renders while the visitor scrolls.
 */
function TitleBlock({ progress }: { progress: MotionValue<number> }) {
  const timeRef = useRef<HTMLSpanElement>(null);
  const hour = useTransform(progress, (p) => formatHour(hourAt(p)));
  useMotionValueEvent(hour, "change", (value) => {
    if (timeRef.current) timeRef.current.textContent = value;
  });

  const cell = "border-white/20 px-3 py-2";
  const label = "block text-[9px] tracking-[0.2em] text-white/45 uppercase";
  return (
    <dl className="text-light/85 grid grid-cols-[auto_auto] border border-white/20 text-[11px] tracking-[0.06em]">
      <div className={cn(cell, "border-r border-b")}>
        <dt className={label}>Drawing</dt>
        <dd>A-001 · Study model</dd>
      </div>
      <div className={cn(cell, "border-b")}>
        <dt className={label}>Scale</dt>
        <dd className="tabular-nums">1:200</dd>
      </div>
      <div className={cn(cell, "border-r")}>
        <dt className={label}>Sun study</dt>
        <dd>Abuja, 9°N</dd>
      </div>
      <div className={cell}>
        <dt className={label}>Time</dt>
        <dd className="tabular-nums">
          <span ref={timeRef}>{formatHour(hourAt(0))}</span>
        </dd>
      </div>
    </dl>
  );
}
