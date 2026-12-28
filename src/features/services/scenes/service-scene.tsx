"use client";

import { ModelCanvas, useSceneProgress, type ModelView } from "@/components/three/model-canvas";
import type { ModelSceneProps } from "@/components/three/model-frame";

import type { ServiceModelKind } from "../components/service-model";
import { ArchitectureModel } from "./architecture";
import { DesignBuildModel } from "./design-build";
import { DevelopmentModel } from "./development";

/**
 * The services page's three models, one per service. Loaded through
 * `next/dynamic` from `service-model.tsx`, so this module and everything it
 * imports is the only place three.js enters the page.
 */
const VIEWS: Record<ServiceModelKind, ModelView> = {
  development: { fit: [52, 42], target: [0, 5, 0], azimuth: 38, elevation: 28 },
  "design-build": { fit: [52, 42], target: [-1.5, 6.5, 0], azimuth: 32, elevation: 24 },
  architecture: { fit: [40, 32], target: [-1, 0.5, 0.5], azimuth: 26, elevation: 34 },
};

const MODELS = {
  development: DevelopmentModel,
  "design-build": DesignBuildModel,
  architecture: ArchitectureModel,
} as const;

export function ServiceScene({ kind, ...frame }: ModelSceneProps & { kind: ServiceModelKind }) {
  return (
    <ModelCanvas active={frame.active} onReady={frame.onReady} view={VIEWS[kind]}>
      <Driven kind={kind} progress={frame.progress} />
    </ModelCanvas>
  );
}

function Driven({
  kind,
  progress,
}: {
  kind: ServiceModelKind;
  progress: ModelSceneProps["progress"];
}) {
  const value = useSceneProgress(progress);
  const Model = MODELS[kind];
  return <Model read={() => value.current} />;
}

export default ServiceScene;
