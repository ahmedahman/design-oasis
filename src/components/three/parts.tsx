"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { smoothstep } from "./math";
import { useStage, type MaterialName } from "./stage";

/** A model-shop tree: a foam ball on a card stem. */
export function Shrub({
  at,
  size = 1.4,
}: {
  at: readonly [number, number, number];
  size?: number;
}) {
  const { materials } = useStage();
  return (
    <group position={at as [number, number, number]}>
      <mesh position-y={size * 0.45} material={materials.card} castShadow>
        <cylinderGeometry args={[0.06, 0.06, size * 0.9, 6]} />
      </mesh>
      <mesh position-y={size * 1.05} material={materials.foliage} castShadow receiveShadow>
        <icosahedronGeometry args={[size * 0.55, 1]} />
      </mesh>
    </group>
  );
}

/** A cylinder set out by its base, like <Block>. */
export function Drum({
  at,
  radius,
  height,
  material,
}: {
  at: readonly [number, number, number];
  radius: number;
  height: number;
  material: MaterialName;
}) {
  const { materials } = useStage();
  return (
    <mesh
      position={[at[0], at[1] + height / 2, at[2]]}
      material={materials[material]}
      castShadow
      receiveShadow
    >
      <cylinderGeometry args={[radius, radius, height, 32]} />
    </mesh>
  );
}

/**
 * A line drawn on the model, as ink on card: a run of points that draws
 * itself from the first to the last as `read()` passes from `from` to `to`.
 */
export function InkLine({
  points,
  read,
  from = 0,
  to = 0,
  color,
}: {
  points: readonly (readonly [number, number, number])[];
  read?: () => number;
  from?: number;
  to?: number;
  color: THREE.Color;
}) {
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    return new THREE.Line(geometry, new THREE.LineBasicMaterial({ color }));
  }, [points, color]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  const ref = useRef<THREE.Line>(null);
  useFrame(() => {
    const drawn = ref.current;
    if (!read || !drawn) return;
    const t = smoothstep(from, to, read());
    drawn.visible = t > 0.001;
    drawn.geometry.setDrawRange(0, Math.ceil(t * points.length));
  });

  return <primitive ref={ref} object={line} />;
}

/**
 * A massing volume drawn as a wire outline, the way a development's envelope
 * is shown before anything is designed: its edges, a floor line every storey,
 * and a faint card fill. It rises from its base as `read()` runs.
 */
export function Envelope({
  x,
  z,
  y = 0,
  h,
  storey = 3,
  read,
  from,
  to,
}: {
  x: readonly [number, number];
  z: readonly [number, number];
  y?: number;
  h: number;
  storey?: number;
  read: () => number;
  from: number;
  to: number;
}) {
  const { palette, unitBox } = useStage();
  const group = useRef<THREE.Group>(null);
  const floors = useRef<THREE.Group>(null);

  const parts = useMemo(() => {
    const edges = new THREE.EdgesGeometry(unitBox);
    const ink = new THREE.LineBasicMaterial({ color: palette.line });
    const fill = new THREE.MeshStandardMaterial({
      color: palette.card,
      roughness: 0.9,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const w = x[1] - x[0];
    const d = z[1] - z[0];
    const ring = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-w / 2, 0, -d / 2),
      new THREE.Vector3(w / 2, 0, -d / 2),
      new THREE.Vector3(w / 2, 0, d / 2),
      new THREE.Vector3(-w / 2, 0, d / 2),
    ]);
    return { edges, ink, fill, ring, w, d };
  }, [unitBox, palette, x, z]);

  useEffect(
    () => () => {
      parts.edges.dispose();
      parts.ink.dispose();
      parts.fill.dispose();
      parts.ring.dispose();
    },
    [parts],
  );

  const count = Math.max(0, Math.floor(h / storey - 0.01));

  useFrame(() => {
    const t = smoothstep(from, to, read());
    const g = group.current;
    if (g) {
      g.visible = t > 0.001;
      g.scale.y = Math.max(t * h, 0.001);
    }
    floors.current?.children.forEach((floor, i) => {
      floor.visible = t * h >= (i + 1) * storey;
    });
  });

  const cx = (x[0] + x[1]) / 2;
  const cz = (z[0] + z[1]) / 2;
  return (
    <group position={[cx, y, cz]}>
      <group ref={group}>
        <lineSegments geometry={parts.edges} material={parts.ink} scale={[parts.w, 1, parts.d]} />
        <mesh geometry={unitBox} material={parts.fill} scale={[parts.w, 1, parts.d]} />
      </group>
      <group ref={floors}>
        {Array.from({ length: count }, (_, i) => (
          <lineLoop
            key={i}
            geometry={parts.ring}
            material={parts.ink}
            position-y={(i + 1) * storey}
          />
        ))}
      </group>
    </group>
  );
}
