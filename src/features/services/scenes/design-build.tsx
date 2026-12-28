"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { Phase } from "@/components/three/phase";
import { Shrub } from "@/components/three/parts";
import { Plinth } from "@/components/three/plinth";
import { Block, Slab, useStage } from "@/components/three/stage";

/**
 * Design and build: the same model, on site.
 *
 * A four-storey frame goes up floor by floor — columns, then the slab above
 * them — with the scaffold climbing alongside and the envelope following two
 * floors behind, while a tower crane slews over it. It finishes part-built:
 * the lower floors closed in, the top floor still frame.
 */
const STOREY = 3.2;
const FLOORS = 4;
const BAY_X = [-6.7, -2.25, 2.25, 6.7];
const BAY_Z = [-4.2, 0, 4.2];

/** Where storey `k` starts and ends in the sequence. */
const storeyWindow = (k: number) => [0.06 + k * 0.17, 0.06 + k * 0.17 + 0.17] as const;

export function DesignBuildModel({ read }: { read: () => number }) {
  return (
    <group>
      <Plinth w={34} d={24} />
      <Slab x={[-8, 8]} z={[-5.2, 5.2]} y={0} h={0.3} material="travertine" />
      <Shrub at={[-12.5, 0, 7]} size={1.4} />
      <Shrub at={[12.5, 0, 7.5]} size={1.2} />

      {Array.from({ length: FLOORS }, (_, k) => {
        const [from, to] = storeyWindow(k);
        const y = 0.3 + k * STOREY;
        const mid = from + (to - from) * 0.55;
        return (
          <group key={k}>
            <Phase read={read} from={from} to={mid} base={y}>
              {BAY_X.map((x) =>
                BAY_Z.map((z) => (
                  <Block
                    key={`${x}${z}`}
                    at={[x, y, z]}
                    size={[0.4, STOREY, 0.4]}
                    material="card"
                  />
                )),
              )}
            </Phase>
            <Phase read={read} from={mid} to={to} mode="drop" drop={5}>
              <Slab x={[-7.2, 7.2]} z={[-4.7, 4.7]} y={y + STOREY - 0.3} h={0.3} material="card" />
            </Phase>
            <Scaffold y={y} read={read} from={from} to={mid} />
            {k < 2 && <Envelope y={y} read={read} from={0.62 + k * 0.14} to={0.78 + k * 0.14} />}
          </group>
        );
      })}

      <Crane />
    </group>
  );
}

/** The closed-in envelope of one storey: solid back and sides, glazed front. */
function Envelope({
  y,
  read,
  from,
  to,
}: {
  y: number;
  read: () => number;
  from: number;
  to: number;
}) {
  const h = STOREY - 0.3;
  const mullions = Array.from({ length: 8 }, (_, i) => -6.3 + i * 1.8);
  return (
    <Phase read={read} from={from} to={to} base={y}>
      <Slab x={[-7.1, 7.1]} z={[-4.6, -4.4]} y={y} h={h} material="plaster" />
      <Slab x={[-7.1, -6.9]} z={[-4.4, 4.4]} y={y} h={h} material="plaster" />
      <Slab x={[6.9, 7.1]} z={[-4.4, 4.4]} y={y} h={h} material="plaster" />
      <Slab x={[-7, 7]} z={[4.45, 4.55]} y={y} h={h} material="glass" shadow={false} />
      {mullions.map((x) => (
        <Block key={x} at={[x, y, 4.5]} size={[0.08, h, 0.12]} material="bronze" />
      ))}
    </Phase>
  );
}

/** One lift of scaffold along the front and the open side: standards, ledgers, a board. */
function Scaffold({
  y,
  read,
  from,
  to,
}: {
  y: number;
  read: () => number;
  from: number;
  to: number;
}) {
  const front = Array.from({ length: 9 }, (_, i) => -8 + i * 2);
  const side = Array.from({ length: 6 }, (_, i) => -5 + i * 2);
  const tube = 0.07;
  return (
    <Phase read={read} from={from} to={to} base={y}>
      {front.map((x) => (
        <Block key={`f${x}`} at={[x, y, 6]} size={[tube, STOREY, tube]} material="bronze" />
      ))}
      {side.map((z) => (
        <Block key={`s${z}`} at={[8.6, y, z]} size={[tube, STOREY, tube]} material="bronze" />
      ))}
      {[1.6, STOREY - 0.05].map((h) => (
        <group key={h}>
          <Block at={[0, y + h, 6]} size={[16, tube, tube]} material="bronze" />
          <Block at={[8.6, y + h, 0]} size={[tube, tube, 10]} material="bronze" />
        </group>
      ))}
      <Slab x={[-8, 8]} z={[5.25, 5.95]} y={y + STOREY - 0.05} h={0.06} material="oak" />
    </Phase>
  );
}

/**
 * A tower crane in the logo lime, behind the building. Its jib slews slowly
 * back and forth over the site on its own clock.
 */
function Crane() {
  const { palette } = useStage();
  const jib = useRef<THREE.Group>(null);
  const paint = useMemo(
    () => new THREE.MeshStandardMaterial({ color: palette.edge, roughness: 0.55 }),
    [palette],
  );
  const { materials, unitBox } = useStage();
  useEffect(() => () => paint.dispose(), [paint]);

  useFrame((state) => {
    if (jib.current)
      jib.current.rotation.y = -0.5 + Math.sin(state.clock.elapsedTime * 0.25) * 0.45;
  });

  const MAST = 15;
  const part = (at: [number, number, number], size: [number, number, number]) => (
    <mesh geometry={unitBox} material={paint} position={at} scale={size} castShadow />
  );

  return (
    <group position={[-10.5, 0, -7]}>
      {part([0, 0, 0], [0.7, MAST, 0.7])}
      <group ref={jib} position-y={MAST}>
        {part([0, 0, 0], [1.2, 1, 1.2])}
        {part([6, 0.6, 0], [14, 0.45, 0.45])}
        {part([-3.4, 0.6, 0], [6, 0.45, 0.45])}
        <mesh
          geometry={unitBox}
          material={materials.plinth}
          position={[-5.6, -0.4, 0]}
          scale={[1.6, 1.4, 1.2]}
          castShadow
        />
        {part([0, 1, 0], [0.3, 2.6, 0.3])}
        {/* The hook line and the load on it. */}
        <mesh
          geometry={unitBox}
          material={materials.bronze}
          position={[10.5, -4.2, 0]}
          scale={[0.05, 4.8, 0.05]}
        />
        <mesh
          geometry={unitBox}
          material={materials.card}
          position={[10.5, -4.6, 0]}
          scale={[3, 0.3, 1.4]}
          castShadow
        />
      </group>
    </group>
  );
}
