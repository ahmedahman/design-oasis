"use client";

import { useFrame } from "@react-three/fiber";
import { createContext, use, useRef } from "react";
import type * as THREE from "three";

import { Phase } from "@/components/three/phase";

/**
 * The values the director writes each frame and the model reads.
 *
 * A plain mutable object, not React state: they change every frame, and a
 * re-render per frame is exactly what R3F exists to avoid.
 */
export type Live = {
  /** 0 bare site → 1 finished, already damped. */
  build: number;
  /** 0 whole → 1 exploded, already damped. */
  explode: number;
  /** 0 day → 1 dusk, already damped. */
  dusk: number;
  /** 0 → 1 through the final beat: storeys close, roof lifts away. */
  roofOff: number;
};

/**
 * Provided by the director that writes it — the component that mutates a ref
 * must be the one that owns it.
 */
export const LiveContext = createContext<React.RefObject<Live> | null>(null);

export function useLive(): React.RefObject<Live> {
  const value = use(LiveContext);
  if (!value) throw new Error("useLive must be used inside the director");
  return value;
}

/**
 * A storey that rises by `lift` metres as the model explodes, and moves to
 * `settle` metres for the final roof-off view.
 */
export function Level({
  lift,
  settle = 0,
  children,
}: {
  lift: number;
  settle?: number;
  children: React.ReactNode;
}) {
  const live = useLive();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const { explode, roofOff } = live.current;
    if (ref.current) ref.current.position.y = lift * explode * (1 - roofOff) + settle * roofOff;
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * The build sequence, in the order the house goes up. Each step is a window of
 * the build value; overlaps are deliberate, so one trade starts before the
 * last has finished, the way a site runs.
 */
export const BUILD = {
  podium: [0, 0.12],
  groundColumns: [0.08, 0.22],
  spine: [0.1, 0.3],
  firstSlab: [0.2, 0.34],
  firstColumns: [0.3, 0.42],
  roofSlab: [0.4, 0.52],
  groundWalls: [0.48, 0.62],
  firstWalls: [0.54, 0.68],
  groundGlass: [0.62, 0.76],
  firstGlass: [0.68, 0.82],
  roofFinish: [0.74, 0.86],
  groundFurniture: [0.8, 0.94],
  firstFurniture: [0.86, 1],
} as const satisfies Record<string, readonly [number, number]>;

/** One step of the build, read from the director's live values. */
export function Step({
  step,
  mode,
  base,
  children,
}: {
  step: keyof typeof BUILD;
  mode?: "grow" | "drop";
  base?: number;
  children: React.ReactNode;
}) {
  const live = useLive();
  const [from, to] = BUILD[step];
  return (
    <Phase read={() => live.current.build} from={from} to={to} mode={mode} base={base}>
      {children}
    </Phase>
  );
}
