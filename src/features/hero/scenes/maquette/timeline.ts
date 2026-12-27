/**
 * The hero's script: scroll progress in, the state of the scene out.
 *
 * Pure functions, no three.js and no React, so the whole choreography reads in
 * one place and the DOM overlay can share the same beats as the camera.
 *
 *   0.00 ─ 0.30   Arrival. Three-quarter view, morning sun, the model whole.
 *   0.30 ─ 0.62   Structure. The model lifts apart into an exploded view, the
 *                 camera rises to look into each floor.
 *   0.66 ─ 1.00   Interior. The storeys close up, the roof lifts away, dusk
 *                 falls and the lamps come on — the camera looks down into
 *                 the furnished first floor.
 */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Hermite smoothstep between two edges. */
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The windows the DOM story uses. Shared so copy and camera can never drift. */
export const BEATS = [
  { id: "site", from: 0, to: 0.26 },
  { id: "structure", from: 0.34, to: 0.62 },
  { id: "interior", from: 0.72, to: 1 },
] as const;

type Shot = {
  at: number;
  /** Degrees around the model, from the front (+z) toward +x. */
  azimuth: number;
  /** Degrees above the horizon. */
  elevation: number;
  distance: number;
  target: readonly [number, number, number];
};

/* Camera keyframes. Spacing between `at` values sets how long each move takes;
   interpolation is smoothstepped per segment so every shot eases in and out. */
const SHOTS: Shot[] = [
  { at: 0, azimuth: 34, elevation: 22, distance: 100, target: [1, 3.2, 0] },
  { at: 0.3, azimuth: 52, elevation: 26, distance: 96, target: [1.5, 4.5, 0] },
  { at: 0.62, azimuth: 68, elevation: 30, distance: 118, target: [1.5, 9.5, 0] },
  { at: 1, azimuth: 24, elevation: 50, distance: 68, target: [2.5, 4.6, -0.5] },
];

export type CameraState = {
  azimuth: number;
  elevation: number;
  distance: number;
  target: [number, number, number];
};

export function cameraAt(p: number): CameraState {
  let i = 0;
  while (i < SHOTS.length - 2 && p > SHOTS[i + 1].at) i++;
  const a = SHOTS[i];
  const b = SHOTS[i + 1];
  const t = smoothstep(a.at, b.at, p);
  return {
    azimuth: lerp(a.azimuth, b.azimuth, t),
    elevation: lerp(a.elevation, b.elevation, t),
    distance: lerp(a.distance, b.distance, t),
    target: [
      lerp(a.target[0], b.target[0], t),
      lerp(a.target[1], b.target[1], t),
      lerp(a.target[2], b.target[2], t),
    ],
  };
}

/** 0 = the model whole, 1 = fully exploded. */
export const explodeAt = (p: number) => smoothstep(0.3, 0.58, p);

/**
 * 0 → 1 across the interior beat: the storeys settle back together and the
 * roof lifts clear out of frame, leaving the presentation-model view — looking
 * down into furnished rooms with the lid off.
 */
export const roofOffAt = (p: number) => smoothstep(0.66, 0.9, p);

/** 0 = daylight, 1 = dusk with the lamps on. */
export const duskAt = (p: number) => smoothstep(0.7, 0.94, p);

/**
 * Clock time of the sun study, in decimal hours: 07:10 on arrival to 18:40 at
 * the end. Abuja sits close to the equator, so the arc is high and nearly
 * east–west.
 */
export const hourAt = (p: number) => lerp(7.15, 18.65, clamp01(p));

/** Sun direction for a decimal hour — a unit vector, y up, model north = −z. */
export function sunAt(hour: number): { x: number; y: number; z: number; elevation: number } {
  // 06:30 rise, 18:50 set; peak just past noon.
  const day = clamp01((hour - 6.5) / 12.35);
  const elevation = Math.sin(day * Math.PI) * 64 + 4; // never quite on the horizon
  // Sweeps east (+x) to west (−x), leaning slightly south (+z) — the façade side.
  const azimuth = lerp(78, -78, day);
  const el = (elevation * Math.PI) / 180;
  const az = (azimuth * Math.PI) / 180;
  return {
    x: Math.cos(el) * Math.sin(az),
    y: Math.sin(el),
    z: Math.cos(el) * Math.cos(az) * 0.55 + 0.25,
    elevation,
  };
}

/** "07:10" for the title block. */
export function formatHour(hour: number): string {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
