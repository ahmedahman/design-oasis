"use client";

import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { createContext, useContext, useRef, useState } from "react";

import { DEPTH, SPRING, TRANSITION } from "@/lib/config/motion";
import { cn } from "@/lib/utils/cn";

const SetActive = createContext<(id: string | null) => void>(() => {});

/**
 * A list that carries a picture beside the pointer: hover a row and its image
 * comes up just right of the cursor, trailing it on a spring and leaning into the
 * direction of travel like a print held by one corner. The studio-site move for
 * a list of names that each stand for a place.
 *
 * Mouse only. On touch, and under reduced motion, the list is just the list —
 * the previews are decoration, every row still says what it is in words.
 *
 * `previews` is keyed by the `id` each `HoverPreviewItem` passes. A row with no
 * entry shows nothing, so a list can mix rows that have pictures with rows that
 * do not yet.
 */
export function HoverPreview({
  previews,
  className,
  children,
}: {
  previews: Record<string, React.ReactNode>;
  className?: string;
  children: React.ReactNode;
}) {
  const [active, setActive] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING.soft);
  const springY = useSpring(y, SPRING.soft);
  const rotate = useTransform(useVelocity(springX), [-1600, 1600], [-DEPTH.sway, DEPTH.sway], {
    clamp: true,
  });

  function onPointerMove(event: React.PointerEvent) {
    if (event.pointerType !== "mouse" || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    // The card rides to the right of the pointer, so the row being pointed at
    // stays readable, and is held inside the list so it never runs off the page.
    const width = card.current?.offsetWidth ?? 0;
    x.set(Math.min(event.clientX - box.left + width * 0.1, box.width - width));
    y.set(event.clientY - box.top);
  }

  return (
    <SetActive.Provider value={setActive}>
      <div
        ref={ref}
        className={cn("relative", className)}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
      >
        {children}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 motion-reduce:hidden max-lg:hidden"
          style={{ x: springX, y: springY, rotate }}
        >
          <div ref={card} className="w-preview relative aspect-[4/3] -translate-y-1/2">
            {Object.entries(previews).map(([id, node]) => (
              <motion.div
                key={id}
                className="shadow-modal absolute inset-0 overflow-hidden"
                initial={false}
                animate={active === id ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                transition={TRANSITION.standard}
              >
                {node}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </SetActive.Provider>
  );
}

/**
 * A row of a `HoverPreview`. A plain block, so it can sit inside whatever list
 * item the page already renders (a staggered `RevealItem as="li"`, usually).
 */
export function HoverPreviewItem({
  id,
  onPointerEnter,
  ...props
}: React.ComponentProps<"div"> & { id: string }) {
  const setActive = useContext(SetActive);

  return (
    <div
      {...props}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setActive(id);
        onPointerEnter?.(event);
      }}
    />
  );
}
