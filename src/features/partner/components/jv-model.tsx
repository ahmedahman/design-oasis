"use client";

import dynamic from "next/dynamic";

import { ModelFrame } from "@/components/three/model-frame";

const JvScene = dynamic(() => import("../scenes/jv-scene"), { ssr: false });

/**
 * The joint venture played as a model above the diagram: the land and the
 * work arrive from either side, meet on the project company, and four returns
 * come out of it. Finished when the frame is centred; the poster is that
 * finished state, with its labels.
 */
export function JvModel({ className }: { className?: string }) {
  return (
    <ModelFrame
      poster={{ src: "/models/jv-wide.png", width: 2400, height: 1200 }}
      narrow={{ src: "/models/jv-narrow.png", width: 1040, height: 780 }}
      alt="A model of a joint venture: a parcel of land and a white building set together on a navy plinth labelled the project company, with four returns in front of it: completed units, profit share, fixed cash or hybrid, and long-term income"
      offset={["start end", "center 0.55"]}
      className={className}
    >
      {(frame) => <JvScene {...frame} />}
    </ModelFrame>
  );
}
