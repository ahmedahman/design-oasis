"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import type { MotionValue } from "motion/react";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useRef, useState } from "react";

import { Maquette, type HeroInput } from "./scenes/maquette/maquette";

type Quality = "high" | "low";

/**
 * The only module that mounts a WebGL context. Loaded through next/dynamic with
 * ssr:false from `hero.tsx`, so three.js never reaches the initial bundle.
 *
 * Two quality tiers. High adds ambient occlusion — the single effect that
 * makes a white model read as a physical object rather than a render — and a
 * bloom that only the lamp shades are bright enough to trigger. A coarse
 * pointer starts on low; PerformanceMonitor drops any device to low if it
 * cannot hold the frame rate, and never climbs back, so there is no flicker
 * between tiers.
 */
export function HeroScene({
  progress,
  input,
  reduced,
  active,
  onReady,
}: {
  progress: MotionValue<number>;
  input: React.RefObject<HeroInput>;
  reduced: boolean;
  /** False while the hero is scrolled out of view: the loop stops entirely. */
  active: boolean;
  onReady?: () => void;
}) {
  const [quality, setQuality] = useState<Quality>(() =>
    window.matchMedia("(pointer: coarse)").matches ? "low" : "high",
  );
  const high = quality === "high";

  return (
    <Canvas
      // `flat` turns off the renderer's tone mapping; the composer applies AgX
      // instead, after AO and bloom, which is the order they need.
      flat
      shadows="percentage"
      frameloop={active ? "always" : "never"}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ fov: 26, near: 1, far: 500, position: [40, 24, 50] }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerformanceMonitor onDecline={() => setQuality("low")} flipflops={1} />
      <Suspense fallback={null}>
        <Maquette
          progress={progress}
          input={input}
          reduced={reduced}
          shadowMapSize={high ? 2048 : 1024}
        />
        <Ready onReady={onReady} />
      </Suspense>

      {high ? (
        <EffectComposer key="high" multisampling={0}>
          <N8AO aoRadius={1.4} distanceFalloff={0.6} intensity={2.4} quality="medium" halfRes />
          {/* Threshold above anything the sun can light: only lamp shades bloom. */}
          <Bloom mipmapBlur luminanceThreshold={5} luminanceSmoothing={0.4} intensity={0.9} />
          <ToneMapping mode={ToneMappingMode.AGX} />
          <SMAA />
        </EffectComposer>
      ) : (
        <EffectComposer key="low" multisampling={0}>
          <ToneMapping mode={ToneMappingMode.AGX} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  );
}

/**
 * Calls back once the scene has actually drawn — two frames, so shaders have
 * compiled and the shadow map is filled — which is when the poster may go.
 */
function Ready({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady?.();
  });
  return null;
}

export default HeroScene;
