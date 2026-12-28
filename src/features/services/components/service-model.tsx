"use client";

import dynamic from "next/dynamic";

import { ModelFrame } from "@/components/three/model-frame";

export type ServiceModelKind = "development" | "design-build" | "architecture";

const ServiceScene = dynamic(() => import("../scenes/service-scene"), { ssr: false });

const ALT: Record<ServiceModelKind, string> = {
  development:
    "A study model of an empty plot between its neighbours, with the outline of a podium, a block and a tower rising from it",
  "design-build":
    "A study model of a four-storey frame under construction, with scaffolding along two sides and a tower crane behind",
  architecture:
    "A white card model of a courtyard house standing on its own floor plan, drawn on the base",
};

/**
 * The model beside each service: it builds itself as the section scrolls into
 * view and is finished by the time the section is centred. The poster is that
 * finished state.
 */
export function ServiceModel({ kind, className }: { kind: ServiceModelKind; className?: string }) {
  return (
    <ModelFrame
      poster={{ src: `/models/${kind}.png`, width: 1280, height: 1024 }}
      alt={ALT[kind]}
      className={className}
    >
      {(frame) => <ServiceScene kind={kind} {...frame} />}
    </ModelFrame>
  );
}
