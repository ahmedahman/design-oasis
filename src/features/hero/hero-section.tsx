import { RevealText } from "@/components/motion";
import { SITE } from "@/lib/config/site";

import { Hero, type HeroBeat } from "./hero";

/**
 * The home page's opening: a study model the visitor scrolls through.
 *
 * Three beats, each a caption over one stage of the model — the whole
 * building, its storeys lifted apart, the interior at dusk. The copy is here
 * rather than in the client component so it stays in the server HTML and is
 * edited in one place. The first beat's heading is the page's h1.
 */
const BEATS: readonly [HeroBeat, HeroBeat, HeroBeat] = [
  {
    index: "01",
    label: "The site",
    lines: ["Land becomes", "an asset when", "someone designs it."],
  },
  {
    index: "02",
    label: "The structure",
    lines: ["The drawing and", "the deal, decided", "together."],
    body: "Design, development planning, financial modelling and delivery sit with one team, so a change to the plan is costed the same day.",
  },
  {
    index: "03",
    label: "The interior",
    lines: ["Through to", "the last finish."],
    body: "The people who set out the walls specify what goes between them: stone, timber, light, the room at dusk.",
  },
];

export function HeroSection() {
  return (
    <Hero
      beats={BEATS}
      eyebrow={SITE.tagline}
      heading={
        <RevealText
          as="h1"
          lines={BEATS[0].lines}
          className="font-display max-w-5xl text-[clamp(2.5rem,7vw,6.5rem)] leading-[0.95] tracking-tight"
        />
      }
      skipTo="#approach"
      poster={{
        wide: "/hero/poster-wide.jpg",
        tall: "/hero/poster-tall.jpg",
        alt: "A white study model of a two-storey villa on a navy plinth, its upper floor cantilevered over a lap pool",
      }}
    />
  );
}
