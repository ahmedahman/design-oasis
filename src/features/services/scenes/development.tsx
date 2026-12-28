"use client";

import { Phase } from "@/components/three/phase";
import { Envelope, InkLine, Shrub } from "@/components/three/parts";
import { Plinth } from "@/components/three/plinth";
import { Block, Slab, useStage } from "@/components/three/stage";

/**
 * Development: a plot, and what it could hold.
 *
 * An empty site between its neighbours. Its boundary is drawn round it, pegs
 * go in at the corners, and the envelope of a scheme rises out of it as a
 * wire outline, storey by storey — a development before anything is designed.
 */
const PLOT = { x: [-9, 9], z: [-6, 6.5] } as const;
const Y = 0.02;

export function DevelopmentModel({ read }: { read: () => number }) {
  const { palette } = useStage();
  const [x0, x1] = PLOT.x;
  const [z0, z1] = PLOT.z;
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ] as const;

  return (
    <group>
      <Plinth w={36} d={26} />

      {/* The road in front, and the neighbours either side, in plain card. */}
      <Slab x={[-18, 18]} z={[8.6, 12.2]} y={0} h={0.05} material="travertine" />
      <Block at={[-13.6, 0, -6.5]} size={[6.4, 4.5, 8]} material="card" />
      <Block at={[13.8, 0, -7]} size={[6, 9, 7]} material="card" />
      <Block at={[14.2, 0, 3.4]} size={[5.2, 3, 6]} material="card" />
      <Shrub at={[-13.4, 0, 2.4]} size={1.6} />
      <Shrub at={[-15.6, 0, 5.6]} size={1.2} />
      <Shrub at={[-11.2, 0, 6.2]} size={1.3} />

      {/* The boundary, drawn round the plot. */}
      <InkLine
        points={[
          [x0, Y, z1],
          [x0, Y, z0],
          [x1, Y, z0],
          [x1, Y, z1],
          [x0, Y, z1],
        ]}
        read={read}
        from={0}
        to={0.22}
        color={palette.line}
      />

      {/* Pegs at the corners. */}
      <Phase read={read} from={0.14} to={0.3}>
        {corners.map(([x, z]) => (
          <Block key={`${x}${z}`} at={[x, 0, z]} size={[0.24, 1.6, 0.24]} material="plinth" />
        ))}
      </Phase>

      {/* The envelope: a podium, a mid-rise block and a tower over it. */}
      <Envelope x={[-8, 8]} z={[-5, 5.5]} h={4.5} storey={4.5} read={read} from={0.28} to={0.5} />
      <Envelope x={[-7, -1]} z={[-4, 2]} y={4.5} h={19.5} read={read} from={0.45} to={0.95} />
      <Envelope x={[1, 7]} z={[-4, 1]} y={4.5} h={9} read={read} from={0.5} to={0.8} />
    </group>
  );
}
