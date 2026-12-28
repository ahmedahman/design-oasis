"use client";

import { Slab } from "./stage";

/**
 * The base every model is mounted on, as the hero's is: the logo navy, a lime
 * pinstripe, and a card top at y = 0 that the model stands on.
 */
export function Plinth({ w, d, x = 0, z = 0 }: { w: number; d: number; x?: number; z?: number }) {
  const sx = [x - w / 2, x + w / 2] as const;
  const sz = [z - d / 2, z + d / 2] as const;
  const out = 0.03;
  return (
    <>
      <Slab x={sx} z={sz} y={-1.2} h={1.06} material="plinth" />
      <Slab
        x={[sx[0] - out, sx[1] + out]}
        z={[sz[0] - out, sz[1] + out]}
        y={-0.16}
        h={0.1}
        material="edge"
      />
      <Slab x={sx} z={sz} y={-0.06} h={0.06} material="card" />
    </>
  );
}
