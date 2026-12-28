"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { damp } from "@/components/three/math";
import { readPalette } from "@/components/three/palette";
import { Stage, useStage } from "@/components/three/stage";

import { Building } from "./building";
import { LiveContext, type Live } from "./live";
import { Site } from "./site";
import {
  buildAt,
  cameraAt,
  duskAt,
  explodeAt,
  hourAt,
  roofOffAt,
  smoothstep,
  sunAt,
} from "./timeline";

/** What the DOM hands the scene: pointer position and the turntable. Mutable, read per frame. */
export type HeroInput = {
  /** Pointer across the viewport, −1 … 1. */
  pointerX: number;
  pointerY: number;
  dragging: boolean;
  /** Total drag so far, radians. Only ever added to; the scene reads the change. */
  drag: number;
  /** Angular velocity at the last drag step, radians per second. */
  velocity: number;
  /** performance.now() of the last drag, for the slow return to the composed view. */
  lastInteraction: number;
};

export function createHeroInput(): HeroInput {
  return { pointerX: 0, pointerY: 0, dragging: false, drag: 0, velocity: 0, lastInteraction: 0 };
}

const DEG = Math.PI / 180;

type MaquetteProps = {
  progress: MotionValue<number>;
  /** Written by the DOM (pointer, drag), read and integrated here every frame. */
  input: React.RefObject<HeroInput>;
  /** Under reduced motion the camera holds its opening shot; light and storeys still follow scroll. */
  reduced: boolean;
  shadowMapSize: number;
};

/**
 * One component owns time. Every frame it reads scroll progress and pointer,
 * damps them, and writes camera, sun, turntable and the live values the model
 * reads. Nothing else in the scene computes choreography.
 *
 * It renders the lights and the turntable it drives, so everything it writes
 * to is its own.
 */
function Director({
  progress,
  input,
  reduced,
  shadowMapSize,
  children,
}: MaquetteProps & { children: React.ReactNode }) {
  const { palette } = useStage();
  const live = useRef<Live>({ build: 1, explode: 0, dusk: 0, roofOff: 0 });
  /* The turntable's own state. The DOM only ever adds to `input.drag`; this
     consumes the difference, so neither side writes to the other's object. */
  const table = useRef({ turn: 0, velocity: 0, seen: 0, wasDragging: false });
  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);
  const smooth = useRef({ p: progress.get(), px: 0, py: 0 });
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const turntable = useRef<THREE.Group>(null);

  /* Lens shift. Wide screens set the model right of centre, clear of the
     headline; narrow screens lift it into the top half. A shifted frustum
     rather than an off-centre target, so verticals stay true — the same
     reason architectural photographers use a shift lens. */
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const { width: w, height: h } = size;
    const wide = w / h >= 1.15;
    cam.setViewOffset(w, h, wide ? -w * 0.13 : 0, wide ? h * 0.02 : h * 0.1, w, h);
    cam.updateProjectionMatrix();
    return () => cam.clearViewOffset();
  }, [camera, size]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const s = smooth.current;
    const pointer = input.current;
    const t = table.current;

    s.p += (progress.get() - s.p) * damp(4.5, dt);
    if (!reduced) {
      s.px += (pointer.pointerX - s.px) * damp(2.5, dt);
      s.py += (pointer.pointerY - s.py) * damp(2.5, dt);
    }

    // Camera.
    const shot = cameraAt(reduced ? 0 : s.p);
    const aspect = state.size.width / state.size.height;
    const reach = aspect < 1 ? 1 + (1 - aspect) * 1.65 : 1;
    const az = (shot.azimuth + s.px * 4) * DEG;
    const el = (shot.elevation - s.py * 2.5) * DEG;
    const r = shot.distance * reach;
    const [tx, ty, tz] = shot.target;
    state.camera.position.set(
      tx + r * Math.cos(el) * Math.sin(az),
      ty + r * Math.sin(el),
      tz + r * Math.cos(el) * Math.cos(az),
    );
    state.camera.lookAt(tx, ty, tz);

    // Build, storeys and dusk.
    live.current.build = buildAt(s.p);
    live.current.explode = explodeAt(s.p);
    live.current.dusk = duskAt(s.p);
    live.current.roofOff = roofOffAt(s.p);
    const dusk = live.current.dusk;

    // Sun study.
    const light = sun.current;
    if (light) {
      const dir = sunAt(hourAt(s.p));
      light.position.set(dir.x, dir.y, dir.z).normalize().multiplyScalar(70);
      const high = smoothstep(4, 34, dir.elevation);
      light.color.copy(palette.sunLow).lerp(palette.sunNoon, high);
      // The sun does the modelling; fill stays low so shadows keep their edge.
      light.intensity = (2.6 + high * 1.6) * (1 - dusk * 0.72);
    }
    if (hemi.current) hemi.current.intensity = 0.32 * (1 - dusk * 0.5);
    state.scene.environmentIntensity = 0.42 * (1 - dusk * 0.55);

    // Turntable: follow the drag, carry its velocity on release, then drift
    // slowly back to the composed view.
    t.turn += pointer.drag - t.seen;
    t.seen = pointer.drag;
    if (pointer.dragging) {
      t.velocity = pointer.velocity;
    } else {
      if (t.wasDragging) t.velocity = pointer.velocity;
      t.turn += t.velocity * dt;
      t.velocity *= Math.exp(-2.8 * dt);
      if (performance.now() - pointer.lastInteraction > 3500) t.turn *= Math.exp(-1.1 * dt);
    }
    t.wasDragging = pointer.dragging;
    const group = turntable.current;
    if (group) group.rotation.y += (t.turn - group.rotation.y) * damp(8, dt);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={[palette.sunNoon, palette.ground, 0.32]} />
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={10}
        shadow-camera-far={150}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-radius={3}
      />
      <LiveContext value={live}>
        <group ref={turntable}>{children}</group>
      </LiveContext>
    </>
  );
}

export function Maquette(props: MaquetteProps) {
  const palette = useMemo(() => readPalette(), []);

  return (
    <Stage palette={palette}>
      <color attach="background" args={[palette.ground]} />
      <fog attach="fog" args={[palette.ground, 95, 210]} />

      {/* A studio, not a sky: softboxes for reflections in the glass, water
          and brass. Built in-scene, so nothing is fetched. */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 12, 0]}
          rotation-x={Math.PI / 2}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          position={[-14, 5, 8]}
          rotation-y={Math.PI / 2}
          scale={[12, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color={palette.lamp}
          position={[14, 4, -8]}
          rotation-y={-Math.PI / 2}
          scale={[10, 5, 1]}
        />
      </Environment>

      {/* The table the model stands on, falling away into the fog. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.8, 0]} receiveShadow>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color={palette.ground} roughness={1} />
      </mesh>

      <Director {...props}>
        <Site />
        <Building />
      </Director>
    </Stage>
  );
}
