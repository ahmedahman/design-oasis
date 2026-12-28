/** Small, pure helpers every scene's choreography shares. No three.js, no React. */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Hermite smoothstep between two edges. */
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Frame-rate independent damping factor for `value += (goal - value) * damp(rate, dt)`. */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
