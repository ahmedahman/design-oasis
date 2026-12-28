import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const FIXTURES = {
  group: ["@/lib/fixtures/*", "**/lib/fixtures/*"],
  message:
    "Only src/lib/data/ may import fixtures — that seam is what makes the CMS swap free. Add a function to lib/data/ instead.",
};

const THREE = {
  // Bare three.js, R3F, postprocessing, and the model kit — all but its two
  // DOM-only modules, which any client component may use.
  regex:
    "^(three|three/.*|@react-three/.*|postprocessing|@/components/three/(?!model-frame$|use-webgl-support$).*)$",
  message:
    "three.js lives only in src/components/three/, src/features/hero/ and a feature's scenes/ folder. Load a scene through next/dynamic with ssr:false behind a poster (see ModelFrame).",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // The architectural rules from AGENTS.md, enforced rather than trusted.
  {
    rules: {
      "no-restricted-imports": ["error", { patterns: [FIXTURES, THREE] }],
    },
  },
  // ...except in the places that own them.
  {
    files: ["src/lib/data/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [THREE] }] },
  },
  {
    files: ["src/components/three/**", "src/features/hero/**", "src/features/*/scenes/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [FIXTURES] }] },
  },

  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
