"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";

import { smoothstep } from "./math";

/**
 * One step of a construction sequence. `read` returns how far the sequence has
 * got, 0 … 1, and the phase plays between `from` and `to` of it:
 *
 * - `grow` rises out of its floor, the way a wall or column goes up. `base` is
 *   the floor it rises from, so a first-floor wall grows from the first floor.
 * - `drop` is lowered into place from above, the way a crane sets a slab.
 *
 * Hidden entirely until it starts, so nothing casts a shadow before it exists.
 */
export function Phase({
  read,
  from,
  to,
  mode = "grow",
  base = 0,
  drop = 6,
  children,
}: {
  read: () => number;
  from: number;
  to: number;
  mode?: "grow" | "drop";
  base?: number;
  /** For `drop`: how far above its place it starts, in metres. */
  drop?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const t = smoothstep(from, to, read());
    group.visible = t > 0.001;
    if (mode === "grow") group.scale.y = Math.max(t, 0.001);
    else group.position.y = (1 - t) * (1 - t) * drop;
  });

  if (mode === "drop") return <group ref={ref}>{children}</group>;
  return (
    <group position-y={base}>
      <group ref={ref}>
        <group position-y={-base}>{children}</group>
      </group>
    </group>
  );
}
