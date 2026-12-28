"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";

import { lerp, smoothstep } from "@/components/three/math";
import { ModelCanvas, useSceneProgress } from "@/components/three/model-canvas";
import type { ModelSceneProps } from "@/components/three/model-frame";
import { Drum, Shrub } from "@/components/three/parts";
import { Plinth } from "@/components/three/plinth";
import { Block, Slab } from "@/components/three/stage";
import { JV_CONTRIBUTIONS, JV_PROJECT, RETURN_OPTIONS } from "@/lib/config/partner";
import { cn } from "@/lib/utils/cn";

/**
 * The joint venture as a model, played as the section scrolls in:
 *
 *   0.00 ─ 0.40   The land slides in from the left and the work — the
 *                 building, designed — from the right.
 *   0.35 ─ 0.62   They meet on the plinth that stands for the project company:
 *                 the land settles onto it and the building is set on the land.
 *   0.60 ─ 1.00   Four returns slide out of its front, one for each way the
 *                 landowner can be paid.
 *
 * The labels are the same words as the diagram below it, so the model never
 * says anything the page does not. They are hidden from assistive technology;
 * the diagram is the readable version.
 */
const LAND = { from: -30, to: 0 };
const WORK = { from: 30, to: 0 };
const RETURN_X = [-13.5, -4.5, 4.5, 13.5];
/* The returns come forward toward the viewer, and the camera stands a little
   to the right, so they are set right by the same amount to sit centred. */
const RETURN_SHIFT = 2.7;

export function JvScene(frame: ModelSceneProps) {
  return (
    <ModelCanvas
      active={frame.active}
      onReady={frame.onReady}
      view={{
        fit: [48, 25],
        narrowFit: [27, 24],
        target: [0, 1.5, 3],
        azimuth: 14,
        elevation: 30,
      }}
    >
      <Model progress={frame.progress} />
    </ModelCanvas>
  );
}

function Model({ progress }: { progress: ModelSceneProps["progress"] }) {
  const p = useSceneProgress(progress);
  const land = useRef<THREE.Group>(null);
  const work = useRef<THREE.Group>(null);
  const returns = useRef<THREE.Group>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const narrow = useThree((state) => state.size.width < 640);

  useFrame(() => {
    const v = p.current;
    const arriveLand = smoothstep(0, 0.36, v);
    const arriveWork = smoothstep(0.06, 0.42, v);
    const set = smoothstep(0.42, 0.62, v);

    if (land.current) {
      land.current.position.x = lerp(LAND.from, LAND.to - 5.5, arriveLand) + 5.5 * set;
    }
    if (work.current) {
      work.current.position.x = lerp(WORK.from, WORK.to + 5.5, arriveWork) - 5.5 * set;
      // Carried in above the table, then set down on the land.
      work.current.position.y = lerp(4.5, 0, set);
    }
    returns.current?.children.forEach((token, i) => {
      const t = smoothstep(0.6 + i * 0.07, 0.8 + i * 0.07, v);
      token.visible = t > 0.001;
      token.position.z = lerp(0, 11, t);
    });

    // Labels follow what they name.
    const shown = [
      arriveLand,
      arriveWork,
      set,
      ...RETURN_X.map((_, i) => smoothstep(0.7 + i * 0.07, 0.85 + i * 0.07, v)),
    ];
    labels.current.forEach((el, i) => {
      if (el) el.style.opacity = String(shown[i] ?? 0);
    });
  });

  const label = (i: number, text: string, style: "strong" | "end" | "plain" = "plain") => (
    <span
      ref={(el) => {
        labels.current[i] = el;
      }}
      className={cn(
        "block whitespace-nowrap",
        style === "strong"
          ? "font-display text-foreground text-sm tracking-tight sm:text-base"
          : "text-muted text-label tracking-label uppercase max-sm:hidden",
        // Anchored by its right edge, so it sits beside the land, not over it.
        style === "end" && "-translate-x-1/2 pr-2",
      )}
      style={{ opacity: 0 }}
    >
      {text}
    </span>
  );

  return (
    <group>
      {/* The project company: a plinth the deal stands on, its name lettered
          along the front edge of its top, in front of the land. */}
      <Plinth w={18} d={12} />
      <Html position={[0, 0.02, 5.1]} center zIndexRange={[1, 0]} className="pointer-events-none">
        {label(2, JV_PROJECT.title, "strong")}
      </Html>

      {/* The land: a parcel of ground with its planting. */}
      <group ref={land} position-x={LAND.from}>
        <Slab x={[-5, 5]} z={[-4, 4]} y={0} h={0.6} material="travertine" />
        <Slab x={[-5, 5]} z={[-4, 4]} y={0.6} h={0.25} material="foliage" />
        <Shrub at={[-3.4, 0.85, -2.6]} size={1.5} />
        <Shrub at={[3.6, 0.85, 2.4]} size={1.1} />
        <Shrub at={[-3.6, 0.85, 2.6]} size={1.2} />
        <Html position={[-5.4, 0.4, 2]} center zIndexRange={[1, 0]} className="pointer-events-none">
          {label(0, `${JV_CONTRIBUTIONS[0].party}: the land`, "end")}
        </Html>
      </group>

      {/* The work: a building, designed and costed, carried in whole. */}
      <group ref={work} position-x={WORK.from}>
        <Block at={[-0.6, 0.85, -0.8]} size={[5.4, 7.2, 4.4]} material="card" />
        <Block at={[1.6, 0.85, 1.6]} size={[3.6, 3.6, 3.2]} material="card" />
        <Slab x={[-3.3, 2.1]} z={[1.42, 1.5]} y={1.25} h={5.6} material="glass" shadow={false} />
        <Html position={[0, 10.4, 0]} center zIndexRange={[1, 0]} className="pointer-events-none">
          {label(1, `${JV_CONTRIBUTIONS[1].party}: the work`)}
        </Html>
      </group>

      {/* The returns, coming out of the front of the project company. */}
      <group ref={returns}>
        {RETURN_X.map((x, i) => (
          <group key={x} position-x={(narrow ? x * 0.56 : x) + RETURN_SHIFT} visible={false}>
            <Slab x={[-1.8, 1.8]} z={[-1.4, 1.4]} y={-1.2} h={0.5} material="plinth" />
            <ReturnToken kind={i} />
            <Html
              position={[0, -1.2, 2.4]}
              center
              zIndexRange={[1, 0]}
              className="pointer-events-none"
            >
              {label(3 + i, RETURN_OPTIONS[i].title)}
            </Html>
          </group>
        ))}
      </group>
    </group>
  );
}

/** A small object for each return, standing on its tile. */
function ReturnToken({ kind }: { kind: number }) {
  const y = -0.7;
  switch (kind) {
    // Completed units: a finished home.
    case 0:
      return (
        <>
          <Block at={[0, y, 0]} size={[2, 1.6, 1.6]} material="card" />
          <Slab x={[-1.1, 1.1]} z={[-0.9, 0.9]} y={y + 1.6} h={0.16} material="card" />
        </>
      );
    // Profit share: a stack of brass discs.
    case 1:
      return (
        <>
          {[0, 1, 2, 3].map((n) => (
            <Drum key={n} at={[0, y + n * 0.32, 0]} radius={0.9} height={0.26} material="brass" />
          ))}
        </>
      );
    // Fixed cash or hybrid: a cash bundle, and a disc on it.
    case 2:
      return (
        <>
          <Block at={[0, y, 0]} size={[2.2, 0.7, 1.2]} material="linen" />
          <Block at={[0, y + 0.7, 0]} size={[2.2, 0.06, 0.3]} material="edge" />
          <Drum at={[0.5, y + 0.76, 0]} radius={0.45} height={0.22} material="brass" />
        </>
      );
    // Long-term income: bars that grow over the term.
    default:
      return (
        <>
          {[0.5, 0.9, 1.3, 1.7].map((h, n) => (
            <Block key={h} at={[-0.9 + n * 0.6, y, 0]} size={[0.4, h, 0.8]} material="oak" />
          ))}
        </>
      );
  }
}

export default JvScene;
