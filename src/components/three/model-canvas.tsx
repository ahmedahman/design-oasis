"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

import { damp } from "./math";
import { readPalette } from "./palette";
import { Stage, useStage } from "./stage";

const DEG = Math.PI / 180;

export type ModelView = {
  /** World width and height, in metres, that must fit inside the frame. */
  fit: readonly [number, number];
  /** `fit` for frames under 640px wide, where a model is framed closer. */
  narrowFit?: readonly [number, number];
  /** What the camera looks at. */
  target?: readonly [number, number, number];
  /** Degrees around the model from the front (+z) toward +x. */
  azimuth?: number;
  /** Degrees above the horizon. */
  elevation?: number;
};

/**
 * The canvas every small model on the site is drawn in: an axonometric camera,
 * the way an architect draws a model to be read rather than photographed, on
 * a transparent ground so the page's own paper shows through, lit by one sun
 * and a studio of softboxes.
 *
 * Only ever imported by a scene module that is itself loaded through
 * `next/dynamic`, so none of this reaches the page bundle.
 */
export function ModelCanvas({
  active,
  onReady,
  view,
  children,
}: {
  active: boolean;
  onReady: () => void;
  view: ModelView;
  children: React.ReactNode;
}) {
  const palette = useMemo(() => readPalette(), []);

  return (
    <Canvas
      orthographic
      flat
      shadows="percentage"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ near: 1, far: 600, position: [80, 60, 80], zoom: 10 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power", stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Suspense fallback={null}>
        <Stage palette={palette}>
          <Axo {...view} />
          <Lights />
          {/* Catches the model's shadow on the page itself. */}
          <mesh rotation-x={-Math.PI / 2} position-y={-1.2} receiveShadow>
            <planeGeometry args={[400, 400]} />
            <shadowMaterial opacity={0.16} />
          </mesh>
          {children}
        </Stage>
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

/**
 * Sizes the orthographic camera so `fit` always fills the frame, and sways it
 * a few degrees — slowly on its own, and toward the pointer when it is over
 * the model — so the model reads as an object in the room, not a picture.
 */
function Axo({ fit, narrowFit, target = [0, 0, 0], azimuth = 35, elevation = 30 }: ModelView) {
  const lean = useRef({ x: 0, y: 0 });
  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const cam = state.camera as THREE.OrthographicCamera;
    const l = lean.current;
    l.x += (state.pointer.x - l.x) * damp(2, dt);
    l.y += (state.pointer.y - l.y) * damp(2, dt);

    const az = (azimuth + Math.sin(state.clock.elapsedTime * 0.2) * 4 + l.x * 5) * DEG;
    const el = (elevation + l.y * 3) * DEG;
    const r = 160;
    const [tx, ty, tz] = target;
    cam.position.set(
      tx + r * Math.cos(el) * Math.sin(az),
      ty + r * Math.sin(el),
      tz + r * Math.cos(el) * Math.cos(az),
    );
    cam.lookAt(tx, ty, tz);

    const [fw, fh] = narrowFit && state.size.width < 640 ? narrowFit : fit;
    const zoom = Math.min(state.size.width / fw, state.size.height / fh);
    if (cam.zoom !== zoom) {
      cam.zoom = zoom;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

function Lights() {
  const { palette } = useStage();
  return (
    <>
      <hemisphereLight args={[palette.sunNoon, palette.travertine, 0.5]} />
      <directionalLight
        castShadow
        position={[-28, 52, 34]}
        intensity={2.6}
        color={palette.sunNoon}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={10}
        shadow-camera-far={160}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2}
          position={[0, 12, 0]}
          rotation-x={Math.PI / 2}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1}
          position={[-14, 5, 8]}
          rotation-y={Math.PI / 2}
          scale={[12, 6, 1]}
        />
      </Environment>
    </>
  );
}

/** Fires once the scene has drawn a few frames: shaders compiled, shadows filled. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

/**
 * Scroll progress, damped inside the render loop so a model eases toward where
 * the page is rather than jumping with each wheel step. Read `.current`.
 */
export function useSceneProgress(progress: MotionValue<number>, rate = 4) {
  const value = useRef(progress.get());
  useFrame((_, delta) => {
    value.current += (progress.get() - value.current) * damp(rate, Math.min(delta, 1 / 20));
  });
  return value;
}
