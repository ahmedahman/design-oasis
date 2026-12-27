"use client";

import { useFrame } from "@react-three/fiber";
import { createContext, use, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import type { Palette } from "./palette";

/**
 * Shared state for the model: its materials and one unit box every block
 * scales; and, separately, the live values the director writes each frame.
 *
 * The live values are a plain mutable object, not React state — they change
 * every frame, and a re-render per frame is exactly what R3F exists to avoid.
 */
export type Live = {
  /** 0 whole → 1 exploded, already damped. */
  explode: number;
  /** 0 day → 1 dusk, already damped. */
  dusk: number;
  /** 0 → 1 through the final beat: storeys close, roof lifts away. */
  roofOff: number;
};

export type Materials = ReturnType<typeof createMaterials>;

type StageValue = {
  materials: Materials;
  palette: Palette;
  unitBox: THREE.BoxGeometry;
};

const StageContext = createContext<StageValue | null>(null);

/**
 * The live values have their own context, provided by the director that
 * writes them — the component that mutates a ref must be the one that owns it.
 */
export const LiveContext = createContext<React.RefObject<Live> | null>(null);

export function useLive(): React.RefObject<Live> {
  const value = use(LiveContext);
  if (!value) throw new Error("useLive must be used inside the director");
  return value;
}

export function useStage(): StageValue {
  const value = use(StageContext);
  if (!value) throw new Error("useStage must be used inside <Stage>");
  return value;
}

export function createMaterials(p: Palette) {
  const std = (
    color: THREE.Color,
    roughness: number,
    extra: THREE.MeshStandardMaterialParameters = {},
  ) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

  return {
    /** The model's own card — every structural surface. */
    card: std(p.card, 0.86),
    plaster: std(p.plaster, 0.92),
    travertine: std(p.travertine, 0.58),
    oak: std(p.oak, 0.6),
    walnut: std(p.walnut, 0.55),
    linen: std(p.linen, 0.98),
    linenDeep: std(p.linenDeep, 1),
    brass: std(p.brass, 0.32, { metalness: 0.85 }),
    bronze: std(p.bronze, 0.45, { metalness: 0.55 }),
    foliage: std(p.foliage, 0.95),
    plinth: std(p.plinth, 0.62),
    ground: std(p.ground, 1),
    /** The lime reveal along the plinth edge — the logo accent, lit from within. */
    edge: std(p.edge, 0.4, { emissive: p.edge, emissiveIntensity: 0.55 }),
    water: new THREE.MeshPhysicalMaterial({
      color: p.water,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: p.glass,
      roughness: 0.04,
      metalness: 0.2,
      transparent: true,
      opacity: 0.3,
      envMapIntensity: 1.6,
      depthWrite: false,
    }),
    /** Lamp shades. Emissive intensity follows dusk. */
    lamp: std(p.lamp, 0.7, { emissive: p.lamp, emissiveIntensity: 0 }),
  };
}

export function Stage({ palette, children }: { palette: Palette; children: React.ReactNode }) {
  const materials = useMemo(() => createMaterials(palette), [palette]);
  /* One geometry for every block in the model: a unit cube whose base sits on
     the origin, scaled per mesh. Bottom-anchored so a block's position is
     where it stands, the way you would set it out on a drawing. */
  const unitBox = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);

  useEffect(
    () => () => {
      Object.values(materials).forEach((m) => m.dispose());
      unitBox.dispose();
    },
    [materials, unitBox],
  );

  const value = useMemo(() => ({ materials, palette, unitBox }), [materials, palette, unitBox]);
  return <StageContext value={value}>{children}</StageContext>;
}

type MaterialName = keyof Materials;

/**
 * A box set out by its base: `at` is the centre of its footprint at floor
 * level, `size` is width × height × depth in metres.
 */
export function Block({
  at,
  size,
  material,
  shadow = true,
  rotation = 0,
}: {
  at: readonly [number, number, number];
  size: readonly [number, number, number];
  material: MaterialName;
  /** Glass and water neither cast nor need to. */
  shadow?: boolean;
  /** Rotation about Y, radians. */
  rotation?: number;
}) {
  const { materials, unitBox } = useStage();
  return (
    <mesh
      geometry={unitBox}
      material={materials[material]}
      position={at as [number, number, number]}
      scale={size as [number, number, number]}
      rotation-y={rotation}
      castShadow={shadow}
      receiveShadow
    />
  );
}

/** A box given by its two plan corners — how a wall or slab is drawn. */
export function Slab({
  x,
  z,
  y,
  h,
  material,
  shadow,
}: {
  x: readonly [number, number];
  z: readonly [number, number];
  y: number;
  h: number;
  material: MaterialName;
  shadow?: boolean;
}) {
  return (
    <Block
      at={[(x[0] + x[1]) / 2, y, (z[0] + z[1]) / 2]}
      size={[Math.abs(x[1] - x[0]), h, Math.abs(z[1] - z[0])]}
      material={material}
      shadow={shadow}
    />
  );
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
