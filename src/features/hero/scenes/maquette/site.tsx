"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { Slab, useStage } from "@/components/three/stage";

import { Tree } from "./furniture";
import { Step } from "./live";

/**
 * The plinth and the site it carries.
 *
 * A presentation model sits on a base: here, the logo navy with a lime
 * pinstripe under a card sheet, the way a studio would mount it. The sheet is
 * the site plan itself — grid axes, a dimension string, a north point and a
 * scale bar are drawn on it — so the building reads as standing on its own
 * drawing.
 */

const W = 44; // plinth, x
const D = 32; // plinth, z
const PX = 56; // texture pixels per metre

/** Metres → texture pixels, origin at the plinth centre. */
const tx = (x: number) => (x + W / 2) * PX;
const tz = (z: number) => (z + D / 2) * PX;

function drawSitePlan(ink: string, font: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = W * PX;
  canvas.height = D * PX;
  const g = canvas.getContext("2d")!;
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineCap = "square";

  const line = (x1: number, z1: number, x2: number, z2: number, width = 2, dash: number[] = []) => {
    g.setLineDash(dash);
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(tx(x1), tz(z1));
    g.lineTo(tx(x2), tz(z2));
    g.stroke();
  };

  const bubble = (x: number, z: number, label: string) => {
    g.setLineDash([]);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(tx(x), tz(z), 0.55 * PX, 0, Math.PI * 2);
    g.stroke();
    g.font = `500 ${0.6 * PX}px ${font}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, tx(x), tz(z) + 2);
  };

  // Grid axes, on the structure: A–E across, 1–3 deep.
  const axesX = [-9.9, -4, 2, 8, 15];
  const axesZ = [-6, 0, 6];
  g.globalAlpha = 0.42;
  axesX.forEach((x, i) => {
    line(x, -15, x, 13.6, 1.5, [18, 10, 4, 10]);
    bubble(x, 14.3, String.fromCharCode(65 + i));
  });
  axesZ.forEach((z, i) => {
    line(-13, z, 20.2, z, 1.5, [18, 10, 4, 10]);
    bubble(20.9, z, String(i + 1));
  });

  // Dimension strings along the front: bay by bay, then overall.
  g.globalAlpha = 0.62;
  const tick = (x: number, z: number) => line(x - 0.22, z + 0.22, x + 0.22, z - 0.22, 2.5);
  const dimZ = 12.2;
  line(axesX[0], dimZ, axesX[axesX.length - 1], dimZ, 1.5);
  g.font = `400 ${0.5 * PX}px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "bottom";
  axesX.forEach((x, i) => {
    tick(x, dimZ);
    const next = axesX[i + 1];
    if (next === undefined) return;
    const mm = Math.round((next - x) * 1000)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    g.fillText(mm, tx((x + next) / 2), tz(dimZ) - 8);
  });
  const overallZ = 13.1;
  line(axesX[0], overallZ, axesX[axesX.length - 1], overallZ, 1.5);
  tick(axesX[0], overallZ);
  tick(axesX[axesX.length - 1], overallZ);

  // North point and scale bar, front left.
  g.globalAlpha = 0.55;
  const nx = tx(-18);
  const nz = tz(11.4);
  g.setLineDash([]);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(nx, nz, 1.1 * PX, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(nx, nz - 1.1 * PX);
  g.lineTo(nx + 0.4 * PX, nz + 0.6 * PX);
  g.lineTo(nx, nz + 0.25 * PX);
  g.closePath();
  g.fill();
  g.font = `500 ${0.55 * PX}px ${font}`;
  g.textBaseline = "bottom";
  g.fillText("N", nx, nz - 1.3 * PX);

  const sx = -20.5;
  const sz = 14.6;
  [0, 1, 2, 3].forEach((i) => {
    if (i % 2 === 0) g.fillRect(tx(sx + i * 1.25), tz(sz), 1.25 * PX, 0.22 * PX);
    else g.strokeRect(tx(sx + i * 1.25), tz(sz), 1.25 * PX, 0.22 * PX);
  });
  g.font = `400 ${0.42 * PX}px ${font}`;
  g.textAlign = "left";
  g.textBaseline = "top";
  g.fillText("0", tx(sx) - 4, tz(sz + 0.35));
  g.fillText("5 m", tx(sx + 5) - 18, tz(sz + 0.35));

  // Sheet title, front right.
  g.globalAlpha = 0.45;
  g.textAlign = "right";
  g.font = `500 ${0.46 * PX}px ${font}`;
  g.fillText("DESIGN OASIS  ·  A-001  ·  STUDY MODEL  ·  1:200", tx(21), tz(15.1));

  return canvas;
}

function SitePlan() {
  const { palette } = useStage();

  const texture = useMemo(() => {
    const ink = `#${palette.line.getHexString(THREE.SRGBColorSpace)}`;
    const font = getComputedStyle(document.body).fontFamily;
    const tex = new THREE.CanvasTexture(drawSitePlan(ink, font));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [palette]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]} receiveShadow>
      <planeGeometry args={[W, D]} />
      <meshStandardMaterial
        map={texture}
        transparent
        depthWrite={false}
        roughness={1}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  );
}

export function Site() {
  return (
    <group>
      {/* Base, pinstripe, sheet. */}
      <Slab x={[-W / 2, W / 2]} z={[-D / 2, D / 2]} y={-1.8} h={1.66} material="plinth" />
      <Slab
        x={[-W / 2 - 0.02, W / 2 + 0.02]}
        z={[-D / 2 - 0.02, D / 2 + 0.02]}
        y={-0.24}
        h={0.17}
        material="edge"
      />
      <Slab x={[-W / 2, W / 2]} z={[-D / 2, D / 2]} y={-0.07} h={0.07} material="card" />
      <SitePlan />

      {/* Planting: a back strip and a garden to the west. */}
      <Slab x={[-W / 2, W / 2]} z={[-D / 2, -10]} y={0} h={0.12} material="foliage" />
      <Slab x={[-W / 2, -13.2]} z={[-10, 6.5]} y={0} h={0.12} material="foliage" />

      {/* Podium in travertine, oak deck to the front: the first thing built. */}
      <Step step="podium">
        <Slab x={[-12, 12.4]} z={[-7.5, 7.5]} y={0} h={0.4} material="travertine" />
        <Slab x={[-12, 12.4]} z={[7.5, 10.8]} y={0} h={0.3} material="oak" />
      </Step>

      {/* Lap pool, running under the cantilever. */}
      <Slab x={[12.4, 19.2]} z={[-5.4, 10.8]} y={0} h={0.1} material="travertine" />
      <Slab x={[12.9, 18.7]} z={[-4.9, 10.3]} y={0.1} h={0.02} material="water" shadow={false} />
      <Slab x={[12.4, 12.9]} z={[-4.9, 10.3]} y={0.1} h={0.2} material="travertine" />
      <Slab x={[18.7, 19.2]} z={[-4.9, 10.3]} y={0.1} h={0.2} material="travertine" />
      <Slab x={[12.4, 19.2]} z={[-5.4, -4.9]} y={0.1} h={0.2} material="travertine" />
      <Slab x={[12.4, 19.2]} z={[10.3, 10.8]} y={0.1} h={0.2} material="travertine" />

      <Tree at={[-17, 0.12, -12.4]} height={6} crown={2.5} />
      <Tree at={[-18, 0.12, 2.6]} height={5} crown={2.1} />
      <Tree at={[-15.4, 0.12, -4.2]} height={3.8} crown={1.6} />
      <Tree at={[7.5, 0.12, -12.8]} height={5.6} crown={2.3} />
      <Tree at={[17.5, 0.12, -12]} height={4.4} crown={1.9} />
      <Tree at={[21, 0, 12.6]} height={3.6} crown={1.4} />
    </group>
  );
}
