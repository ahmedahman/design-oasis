import { RevealText } from "@/components/motion";

import { Hero, type HeroBeat } from "./hero";

/**
 * The home page's opening: a study model the visitor scrolls through.
 *
 * Four beats, each a caption over one stage of the model — the whole
 * building, the building going up, its storeys lifted apart, the interior at
 * dusk. The copy is here
 * rather than in the client component so it stays in the server HTML and is
 * edited in one place. The first beat's heading is the page's h1.
 */
const BEATS: readonly [HeroBeat, HeroBeat, HeroBeat, HeroBeat] = [
  {
    index: "01",
    lines: ["We design and", "develop property", "across Nigeria"],
  },
  {
    index: "02",
    lines: ["From the podium", "to the furniture"],
    body: "We also build what we design. The model goes up in the order a real building does: podium, columns, floor slabs, walls, glass, then the fit-out.",
  },
  {
    index: "03",
    lines: ["Design and", "finance under", "one roof"],
    body: "The same firm does the architecture, the development planning and the financial modelling, so you are not passing a project between consultants.",
  },
  {
    index: "04",
    lines: ["A study model,", "floor by floor"],
    body: "This villa is not a client project. We built the model to show how a house goes together, from the site plan to the furniture.",
  },
];

export function HeroSection() {
  return (
    <Hero
      beats={BEATS}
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
