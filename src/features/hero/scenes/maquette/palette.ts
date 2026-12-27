import * as THREE from "three";

/**
 * The model is painted from the same tokens as the DOM. Nothing in the scene
 * carries a hex: each colour is read from the `@theme` block in globals.css at
 * runtime, so the building and the materials board can never drift apart.
 *
 * Read once per mount. Tokens do not change during a session.
 */
const TOKENS = {
  ground: "--color-navy-950",
  plinth: "--color-navy-900",
  edge: "--color-lime",
  line: "--color-navy-800",
  card: "--color-material-card",
  plaster: "--color-material-plaster",
  travertine: "--color-material-travertine",
  oak: "--color-material-oak",
  walnut: "--color-material-walnut",
  linen: "--color-material-linen",
  linenDeep: "--color-material-linen-weave",
  brass: "--color-material-brass",
  bronze: "--color-material-bronze",
  glass: "--color-material-glass",
  water: "--color-material-water",
  foliage: "--color-material-foliage",
  lamp: "--color-material-lamp",
  sunNoon: "--color-sun-noon",
  sunLow: "--color-sun-low",
} as const;

export type Palette = Record<keyof typeof TOKENS, THREE.Color>;

export function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const entries = Object.entries(TOKENS).map(([key, variable]) => {
    const value = style.getPropertyValue(variable).trim();
    // A missing token is a build mistake, not a runtime state: make it loud.
    if (!value && process.env.NODE_ENV !== "production") {
      console.warn(`[maquette] token ${variable} is not defined`);
    }
    return [key, new THREE.Color(value || "#ff00ff")];
  });
  return Object.fromEntries(entries) as Palette;
}
