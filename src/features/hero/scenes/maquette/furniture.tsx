"use client";

import { Block, useStage } from "@/components/three/stage";

/**
 * Furniture at true size, in metres, so the rooms read at the right scale from
 * any camera. Pieces are simplified the way a presentation model simplifies
 * them: correct proportion and material, no detail you could not see at 1:50.
 *
 * Each piece is drawn facing +z from a local origin at the centre of its
 * footprint; `at` and `turn` place it in the room.
 */
type Placed = {
  at: readonly [number, number, number];
  /** Quarter turns about Y. */
  turn?: number;
};

function Piece({ at, turn = 0, children }: Placed & { children: React.ReactNode }) {
  return (
    <group position={at as [number, number, number]} rotation-y={(turn * Math.PI) / 2}>
      {children}
    </group>
  );
}

function Drum({
  at,
  radius,
  height,
  material,
  segments = 28,
}: {
  at: readonly [number, number, number];
  radius: number;
  height: number;
  material: "travertine" | "oak" | "brass" | "card" | "walnut" | "plaster";
  segments?: number;
}) {
  const { materials } = useStage();
  return (
    <mesh
      position={[at[0], at[1] + height / 2, at[2]]}
      material={materials[material]}
      castShadow
      receiveShadow
    >
      <cylinderGeometry args={[radius, radius, height, segments]} />
    </mesh>
  );
}

export function Sofa({ at, turn, length = 2.6 }: Placed & { length?: number }) {
  return (
    <Piece at={at} turn={turn}>
      <Block at={[0, 0, 0]} size={[length, 0.42, 0.95]} material="linen" />
      <Block at={[0, 0.42, -0.36]} size={[length, 0.4, 0.22]} material="linen" />
      <Block at={[-length / 2 + 0.11, 0.42, 0]} size={[0.22, 0.2, 0.95]} material="linen" />
      <Block at={[length / 2 - 0.11, 0.42, 0]} size={[0.22, 0.2, 0.95]} material="linen" />
      {/* Two cushions in the deeper weave — the only pattern in the room. */}
      <Block at={[-length / 4, 0.42, -0.18]} size={[0.5, 0.36, 0.14]} material="linenDeep" />
      <Block at={[length / 4, 0.42, -0.18]} size={[0.5, 0.36, 0.14]} material="linenDeep" />
    </Piece>
  );
}

export function Armchair({ at, turn }: Placed) {
  return (
    <Piece at={at} turn={turn}>
      <Block at={[0, 0, 0]} size={[0.85, 0.4, 0.85]} material="linenDeep" />
      <Block at={[0, 0.4, -0.32]} size={[0.85, 0.36, 0.2]} material="linenDeep" />
    </Piece>
  );
}

export function CoffeeTable({ at, radius = 0.55 }: Placed & { radius?: number }) {
  return <Drum at={at} radius={radius} height={0.36} material="travertine" />;
}

export function Rug({ at, size }: Placed & { size: readonly [number, number] }) {
  return <Block at={at} size={[size[0], 0.02, size[1]]} material="linenDeep" />;
}

export function DiningSet({ at, turn }: Placed) {
  const chairs: [number, number, number][] = [
    [-0.7, 0, -0.7],
    [0, 0, -0.7],
    [0.7, 0, -0.7],
    [-0.7, 0, 0.7],
    [0, 0, 0.7],
    [0.7, 0, 0.7],
  ];
  return (
    <Piece at={at} turn={turn}>
      <Block at={[0, 0.72, 0]} size={[2.2, 0.06, 0.95]} material="oak" />
      <Block at={[-0.9, 0, 0]} size={[0.08, 0.72, 0.7]} material="oak" />
      <Block at={[0.9, 0, 0]} size={[0.08, 0.72, 0.7]} material="oak" />
      {chairs.map((c) => (
        <group key={c.join()} position={c}>
          <Block at={[0, 0, 0]} size={[0.46, 0.45, 0.46]} material="walnut" />
          <Block at={[0, 0.45, c[2] < 0 ? -0.2 : 0.2]} size={[0.46, 0.4, 0.06]} material="walnut" />
        </group>
      ))}
    </Piece>
  );
}

export function Kitchen({ at, turn, length = 4.8 }: Placed & { length?: number }) {
  return (
    <Piece at={at} turn={turn}>
      {/* Back run: tall oak units, a worktop, a run of base units. */}
      <Block at={[0, 0, -0.9]} size={[length, 0.88, 0.62]} material="oak" />
      <Block at={[0, 0.88, -0.9]} size={[length, 0.04, 0.64]} material="travertine" />
      <Block at={[-length / 2 + 0.45, 0, -0.9]} size={[0.9, 2.4, 0.64]} material="oak" />
      {/* Island in stone, with a brass pendant rail over it. */}
      <Block at={[0.4, 0, 0.6]} size={[2.6, 0.92, 1.0]} material="travertine" />
      <Block at={[0.4, 2.35, 0.6]} size={[2.0, 0.03, 0.03]} material="brass" />
    </Piece>
  );
}

export function Bed({ at, turn }: Placed) {
  return (
    <Piece at={at} turn={turn}>
      <Block at={[0, 0, 0]} size={[2.0, 0.28, 2.2]} material="oak" />
      <Block at={[0, 0.28, 0.05]} size={[1.85, 0.22, 2.0]} material="linen" />
      <Block at={[0, 0, -1.12]} size={[2.1, 1.05, 0.08]} material="walnut" />
      <Block at={[-0.45, 0.5, -0.78]} size={[0.7, 0.14, 0.4]} material="card" />
      <Block at={[0.45, 0.5, -0.78]} size={[0.7, 0.14, 0.4]} material="card" />
      <Block at={[0, 0.5, 0.65]} size={[1.9, 0.04, 0.6]} material="linenDeep" />
      {/* Bedside tables, each with a lamp. */}
      <Block at={[-1.32, 0, -0.85]} size={[0.5, 0.5, 0.45]} material="walnut" />
      <Block at={[1.32, 0, -0.85]} size={[0.5, 0.5, 0.45]} material="walnut" />
      <Lamp at={[-1.32, 0.5, -0.85]} stem={0.22} />
      <Lamp at={[1.32, 0.5, -0.85]} stem={0.22} />
    </Piece>
  );
}

export function Wardrobe({ at, turn, length = 3 }: Placed & { length?: number }) {
  return (
    <Piece at={at} turn={turn}>
      <Block at={[0, 0, 0]} size={[length, 2.5, 0.62]} material="walnut" />
    </Piece>
  );
}

export function BathSuite({ at, turn }: Placed) {
  return (
    <Piece at={at} turn={turn}>
      {/* Freestanding tub: an outer shell and a shallow water line inside. */}
      <Block at={[0, 0, 0.4]} size={[1.75, 0.58, 0.85]} material="card" />
      <Block at={[0, 0.5, 0.4]} size={[1.5, 0.09, 0.62]} material="plaster" />
      {/* Vanity: stone top on a walnut drawer unit. */}
      <Block at={[0, 0, -1.2]} size={[1.6, 0.8, 0.5]} material="walnut" />
      <Block at={[0, 0.8, -1.2]} size={[1.65, 0.05, 0.52]} material="travertine" />
      <Block at={[0, 1.1, -1.43]} size={[1.0, 0.9, 0.03]} material="brass" />
    </Piece>
  );
}

/** A table or floor lamp. The shade is the emissive part that lights at dusk. */
export function Lamp({ at, stem = 1.45 }: Placed & { stem?: number }) {
  const { materials } = useStage();
  return (
    <group position={at as [number, number, number]}>
      <Block at={[0, 0, 0]} size={[0.03, stem, 0.03]} material="brass" />
      <mesh position={[0, stem + 0.14, 0]} material={materials.lamp} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 0.28, 20, 1, true]} />
      </mesh>
    </group>
  );
}

/** A globe pendant on a brass drop. `at` is the ceiling point. */
export function Pendant({ at, drop = 1.2 }: Placed & { drop?: number }) {
  const { materials } = useStage();
  return (
    <group position={at as [number, number, number]}>
      <Block at={[0, -drop, 0]} size={[0.015, drop, 0.015]} material="brass" />
      <mesh position={[0, -drop - 0.2, 0]} material={materials.lamp}>
        <sphereGeometry args={[0.22, 20, 14]} />
      </mesh>
    </group>
  );
}

export function Plant({ at, scale = 1 }: Placed & { scale?: number }) {
  const { materials } = useStage();
  return (
    <group position={at as [number, number, number]} scale={scale}>
      <Drum at={[0, 0, 0]} radius={0.22} height={0.45} material="plaster" />
      <mesh position={[0, 0.95, 0]} material={materials.foliage} castShadow>
        <sphereGeometry args={[0.42, 20, 14]} />
      </mesh>
    </group>
  );
}

/** A model tree: a turned trunk and a foam-ball crown, as a model shop makes them. */
export function Tree({
  at,
  height = 5,
  crown = 2.2,
}: Placed & { height?: number; crown?: number }) {
  const { materials } = useStage();
  return (
    <group position={at as [number, number, number]}>
      <Drum at={[0, 0, 0]} radius={0.12} height={height} material="walnut" segments={8} />
      <mesh position={[0, height + crown * 0.35, 0]} material={materials.foliage} castShadow>
        <sphereGeometry args={[crown, 28, 20]} />
      </mesh>
    </group>
  );
}
