"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { smoothstep } from "@/components/three/math";
import { Phase } from "@/components/three/phase";
import { Shrub } from "@/components/three/parts";
import { Plinth } from "@/components/three/plinth";
import { Slab, useStage } from "@/components/three/stage";

/**
 * Architecture: a white study model standing on its own plan.
 *
 * The plan is drawn on the base first — walls in solid poché, the grid, a
 * dimension string, a north point — then the walls rise out of their own
 * lines, and the roofs are set on. The walls in the model and the walls on
 * the drawing come from the same list, so they can never disagree.
 */

/** Walls as plan runs: [x1, z1, x2, z2]. A courtyard house in an L. */
const WALLS = [
  // Main wing.
  [-10, -6, 6, -6],
  [-10, -6, -10, 0],
  [-10, 0, -8, 0],
  [-6, 0, -3, 0],
  [-1, 0, 0, 0],
  // Garden wing and its glazed court side.
  [6, -6, 6, 7],
  [0, 0, 0, 2.5],
  [0, 5, 0, 7],
  [0, 7, 6, 7],
  // Rooms.
  [-4, -6, -4, -2.2],
  [2.6, -6, 2.6, -3],
  [2.6, 2.2, 6, 2.2],
] as const;

const T = 0.3; // wall thickness
const H = 3.2; // wall height
const SHEET = { w: 30, d: 22 } as const;
const PX = 48; // texture pixels per metre

function drawPlan(ink: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SHEET.w * PX;
  canvas.height = SHEET.d * PX;
  const g = canvas.getContext("2d")!;
  const tx = (x: number) => (x + SHEET.w / 2) * PX;
  const tz = (z: number) => (z + SHEET.d / 2) * PX;
  g.strokeStyle = ink;
  g.fillStyle = ink;

  // Grid.
  g.globalAlpha = 0.55;
  g.lineWidth = 2;
  g.setLineDash([16, 8, 4, 8]);
  for (const x of [-10, -4, 2.6, 6]) {
    g.beginPath();
    g.moveTo(tx(x), tz(-9));
    g.lineTo(tx(x), tz(9.5));
    g.stroke();
  }
  for (const z of [-6, 0, 7]) {
    g.beginPath();
    g.moveTo(tx(-13), tz(z));
    g.lineTo(tx(9), tz(z));
    g.stroke();
  }
  g.setLineDash([]);

  // Walls in poché, a little wider than the model's so they read under it.
  g.globalAlpha = 0.9;
  for (const [x1, z1, x2, z2] of WALLS) {
    const left = Math.min(x1, x2) - T / 2 - 0.05;
    const top = Math.min(z1, z2) - T / 2 - 0.05;
    const width = Math.abs(x2 - x1) + T + 0.1;
    const height = Math.abs(z2 - z1) + T + 0.1;
    g.fillRect(tx(left), tz(top), width * PX, height * PX);
  }

  // Door swings in the openings.
  g.globalAlpha = 0.7;
  g.lineWidth = 2.5;
  for (const [x, z, r, a0, a1] of [
    [-8, 0, 2, Math.PI, Math.PI * 1.5],
    [-3, 0, 2, Math.PI * 1.5, Math.PI * 2],
  ] as const) {
    g.beginPath();
    g.arc(tx(x), tz(z), r * PX, a0, a1);
    g.stroke();
  }

  // Dimension string along the front.
  g.globalAlpha = 0.8;
  g.lineWidth = 2;
  const dz = 9;
  g.beginPath();
  g.moveTo(tx(-10), tz(dz));
  g.lineTo(tx(6), tz(dz));
  g.stroke();
  for (const x of [-10, -4, 2.6, 6]) {
    g.beginPath();
    g.moveTo(tx(x) - 8, tz(dz) + 8);
    g.lineTo(tx(x) + 8, tz(dz) - 8);
    g.stroke();
  }

  // North point.
  const nx = tx(11);
  const nz = tz(6.5);
  g.beginPath();
  g.arc(nx, nz, 1.1 * PX, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(nx, nz - 1.1 * PX);
  g.lineTo(nx + 0.4 * PX, nz + 0.6 * PX);
  g.lineTo(nx, nz + 0.25 * PX);
  g.closePath();
  g.fill();

  return canvas;
}

export function ArchitectureModel({ read }: { read: () => number }) {
  const { palette } = useStage();

  const texture = useMemo(() => {
    const ink = `#${palette.line.getHexString(THREE.SRGBColorSpace)}`;
    const tex = new THREE.CanvasTexture(drawPlan(ink));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [palette]);
  useEffect(() => () => texture.dispose(), [texture]);

  // The drawing inks in before anything stands on it.
  const ink = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (ink.current) ink.current.opacity = smoothstep(0, 0.22, read());
  });

  return (
    <group>
      <Plinth w={SHEET.w} d={SHEET.d} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.005} receiveShadow>
        <planeGeometry args={[SHEET.w, SHEET.d]} />
        <meshStandardMaterial
          ref={ink}
          map={texture}
          transparent
          opacity={0}
          depthWrite={false}
          roughness={1}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      <Phase read={read} from={0.22} to={0.62}>
        {WALLS.map(([x1, z1, x2, z2]) => (
          <Slab
            key={`${x1}${z1}${x2}${z2}`}
            x={[Math.min(x1, x2) - T / 2, Math.max(x1, x2) + T / 2]}
            z={[Math.min(z1, z2) - T / 2, Math.max(z1, z2) + T / 2]}
            y={0}
            h={H}
            material="card"
          />
        ))}
        {/* Glazing to the court. */}
        <Slab x={[-8, -6]} z={[-0.05, 0.05]} y={0} h={H} material="glass" shadow={false} />
        <Slab x={[-3, -1]} z={[-0.05, 0.05]} y={0} h={H} material="glass" shadow={false} />
        <Slab x={[-0.05, 0.05]} z={[2.5, 5]} y={0} h={H} material="glass" shadow={false} />
      </Phase>

      {/* The roof is set on the main wing only: the garden wing is left open,
          the way a study model is cut to show its rooms. */}
      <Phase read={read} from={0.62} to={0.84} mode="drop" drop={4}>
        <Slab x={[-10.6, 6.6]} z={[-6.6, 0.6]} y={H} h={0.3} material="card" />
      </Phase>

      <Phase read={read} from={0.8} to={1} mode="drop" drop={2}>
        <Shrub at={[-5, 0, 4]} size={1.6} />
        <Shrub at={[-2.6, 0, 6]} size={1.2} />
        <Shrub at={[-11.8, 0, -3]} size={1.3} />
      </Phase>
    </group>
  );
}
