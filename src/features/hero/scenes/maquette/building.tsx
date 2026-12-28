"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";

import { Block, Slab, useStage } from "@/components/three/stage";

import {
  Armchair,
  BathSuite,
  Bed,
  CoffeeTable,
  DiningSet,
  Kitchen,
  Lamp,
  Pendant,
  Plant,
  Rug,
  Sofa,
  Wardrobe,
} from "./furniture";
import { Level, Step, useLive } from "./live";

/**
 * The study model: a two-storey villa set out on a 6 m grid.
 *
 * A glazed ground floor sits under a long upper bar that cantilevers nine
 * metres toward the pool, held against a travertine spine wall that runs the
 * full depth and stands above the roof. Timber fins screen the bedroom; the
 * living room at the end of the cantilever is glazed on three sides.
 *
 * Three storeys, each a <Level>, so the director can lift them apart into an
 * exploded view. Inside each, every trade is a <Step> of the build sequence —
 * columns, slab, walls, glass, furniture — so the model can go up in the
 * order a real one would. Every level carries its own furniture and its own dusk light,
 * so it travels as one piece.
 *
 *   x  −10.5 … 16     (spine wall to roof overhang)
 *   y   0.4 ground · 3.85 first · 6.85 roof
 *   z  −7.5 … 7.5     (back to front; the front faces +z, the pool, the view)
 */

const GROUND = 0.4;
const FIRST = 3.85;
const ROOF = 6.85;
const STOREY = 3.0;

/** Warm interior light that rises with dusk. No shadows: three of them cost nothing that way. */
function DuskLight({ at, strength = 1 }: { at: [number, number, number]; strength?: number }) {
  const { palette } = useStage();
  const live = useLive();
  const ref = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (ref.current) ref.current.intensity = live.current.dusk * 40 * strength;
  });
  return <pointLight ref={ref} position={at} color={palette.lamp} distance={10} decay={1.5} />;
}

/** Lamp shades brighten with dusk. One material, so one write per frame. */
function LampGlow() {
  const { materials } = useStage();
  const live = useLive();
  const lamp = useRef(materials.lamp);
  useFrame(() => {
    lamp.current.emissiveIntensity = 0.2 + live.current.dusk * 11;
  });
  return null;
}

/** A square column in the model's card. */
function Column({ x, z, y }: { x: number; z: number; y: number }) {
  return <Block at={[x, y, z]} size={[0.3, STOREY, 0.3]} material="card" />;
}

function GroundFloor() {
  const mullions = Array.from({ length: 9 }, (_, i) => -9.9 + i * 1.98);
  return (
    <Level lift={0}>
      {/* Frame: columns on the grid, inside the glass line. */}
      <Step step="groundColumns" base={GROUND}>
        {[-4, 2, 5.75].map((x) =>
          [-4.2, 4.2].map((z) => <Column key={`${x}${z}`} x={x} z={z} y={GROUND} />),
        )}
      </Step>

      {/* Envelope: solid plaster to the street side, glass to the garden. */}
      <Step step="groundWalls" base={GROUND}>
        <Slab x={[-9.9, 6]} z={[-4.6, -4.4]} y={GROUND} h={STOREY} material="plaster" />
        {mullions.map((x) => (
          <Block key={x} at={[x, GROUND, 4.5]} size={[0.07, STOREY, 0.12]} material="bronze" />
        ))}
      </Step>
      <Step step="groundGlass" base={GROUND}>
        <Slab
          x={[-9.9, 6]}
          z={[4.45, 4.55]}
          y={GROUND}
          h={STOREY}
          material="glass"
          shadow={false}
        />
        <Slab
          x={[5.95, 6.05]}
          z={[-4.4, 4.45]}
          y={GROUND}
          h={STOREY}
          material="glass"
          shadow={false}
        />
      </Step>

      <Step step="groundFurniture" base={GROUND}>
        {/* Kitchen and dining to the back and left. */}
        <Kitchen at={[-6.5, GROUND, -3.3]} />
        <DiningSet at={[-2.2, GROUND, 1.3]} />
        <Pendant at={[-2.2, GROUND + STOREY, 1.3]} drop={1.1} />

        {/* Living, opening onto the terrace. */}
        <Rug at={[3, GROUND, 0.7]} size={[3.8, 3]} />
        <Sofa at={[3, GROUND, -0.7]} length={2.8} />
        <CoffeeTable at={[3, GROUND, 0.8]} />
        <Armchair at={[1.1, GROUND, 1.5]} turn={1} />
        <Armchair at={[4.9, GROUND, 1.5]} turn={-1} />
        <Lamp at={[5.4, GROUND, -1.6]} />
        <Plant at={[-9.25, GROUND, 3.8]} />
      </Step>

      <DuskLight at={[2, GROUND + 2.4, 0]} />
    </Level>
  );
}

function FirstFloor() {
  // Fins over the bedroom only: privacy where it is needed, view where it is not.
  const fins = Array.from({ length: 22 }, (_, i) => -9.7 + i * 0.5);
  return (
    <Level lift={7}>
      <Step step="firstSlab" mode="drop">
        <Slab x={[-9.9, 15]} z={[-6, 6]} y={GROUND + STOREY} h={0.45} material="card" />
        <Slab x={[-9.9, 15]} z={[-5.8, 5.55]} y={FIRST} h={0.02} material="oak" />
      </Step>

      <Step step="firstColumns" base={FIRST}>
        {[-4, 8].map((x) =>
          [-5.5, 5.35].map((z) => <Column key={`${x}${z}`} x={x} z={z} y={FIRST} />),
        )}
      </Step>

      <Step step="firstWalls" base={FIRST}>
        <Slab x={[-9.9, 15]} z={[-6, -5.75]} y={FIRST} h={STOREY} material="card" />
        {fins.map((x) => (
          <Block key={x} at={[x, FIRST, 5.98]} size={[0.09, STOREY, 0.42]} material="oak" />
        ))}
        {/* Partitions: bedroom | bath | living. */}
        <Slab x={[0.85, 1.0]} z={[-5.75, 2.2]} y={FIRST} h={STOREY} material="plaster" />
        <Slab x={[7.9, 8.05]} z={[-5.75, 1.4]} y={FIRST} h={STOREY} material="plaster" />
      </Step>
      <Step step="firstGlass" base={FIRST}>
        <Slab x={[-9.9, 15]} z={[5.6, 5.7]} y={FIRST} h={STOREY} material="glass" shadow={false} />
        <Slab
          x={[14.85, 14.95]}
          z={[-5.75, 5.6]}
          y={FIRST}
          h={STOREY}
          material="glass"
          shadow={false}
        />
      </Step>

      <Step step="firstFurniture" base={FIRST}>
        {/* Bedroom. */}
        <Rug at={[-5, FIRST, -2.5]} size={[3.4, 3.2]} />
        <Bed at={[-5, FIRST, -3.4]} />
        <Wardrobe at={[-9.45, FIRST, -0.4]} turn={1} length={3.2} />
        <Armchair at={[-1.3, FIRST, 3.5]} turn={2} />

        {/* Bath. */}
        <BathSuite at={[4.5, FIRST, -3.7]} />
        <Plant at={[2, FIRST, 3.8]} />

        {/* Living, at the end of the cantilever. */}
        <Block at={[11.5, FIRST, -5.4]} size={[5, 2.2, 0.36]} material="walnut" />
        <Rug at={[11.5, FIRST, 0.6]} size={[4.2, 3.2]} />
        <Sofa at={[11.5, FIRST, -1.1]} length={2.9} />
        <CoffeeTable at={[11.5, FIRST, 0.7]} radius={0.6} />
        <Armchair at={[9.3, FIRST, 1.7]} turn={1} />
        <Armchair at={[13.7, FIRST, 1.7]} turn={-1} />
        <Lamp at={[14.2, FIRST, -2.4]} />
        <Pendant at={[11.5, ROOF, 0.6]} drop={1.25} />
      </Step>

      <DuskLight at={[11.5, FIRST + 2.3, 0.5]} strength={1.2} />
      <DuskLight at={[-5, FIRST + 2.2, -1.5]} strength={0.8} />
    </Level>
  );
}

function Roof() {
  return (
    <Level lift={14.5} settle={34}>
      <Step step="roofSlab" mode="drop">
        <Slab x={[-9.9, 16]} z={[-6.6, 7.4]} y={ROOF} h={0.5} material="card" />
      </Step>
      {/* Planted roof and a skylight over the living room. */}
      <Step step="roofFinish" base={ROOF + 0.5}>
        <Slab x={[-7, 1]} z={[-4.6, 2.6]} y={ROOF + 0.5} h={0.32} material="foliage" />
        <Slab
          x={[9.4, 13.6]}
          z={[-2.6, 1.4]}
          y={ROOF + 0.5}
          h={0.22}
          material="glass"
          shadow={false}
        />
      </Step>
      <Step step="firstFurniture" base={ROOF + 0.5}>
        <Plant at={[3.4, ROOF + 0.5, -3]} scale={1.6} />
      </Step>
    </Level>
  );
}

export function Building() {
  return (
    <group>
      <LampGlow />
      {/* The spine: travertine, full depth, above the roof. It does not move
          in the exploded view — the storeys slide up past it. */}
      <Step step="spine" base={GROUND}>
        <Slab x={[-10.5, -9.9]} z={[-7.5, 7.5]} y={GROUND} h={9.2} material="travertine" />
      </Step>
      <GroundFloor />
      <FirstFloor />
      <Roof />
    </group>
  );
}
