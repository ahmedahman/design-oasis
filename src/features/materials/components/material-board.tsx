import { Parallax, Reveal, Tilt, TiltGlare } from "@/components/motion";
import { DEPTH } from "@/lib/config/motion";
import { MATERIALS } from "@/lib/config/materials";
import { cn } from "@/lib/utils/cn";

/**
 * Where each sample sits on the board. Different sizes and different depths,
 * so the board reads as objects laid on a surface — the nearest samples
 * travel furthest as the page scrolls — rather than a grid of tiles.
 *
 * Layout lives here, not in the config: it is how this board is composed,
 * not a property of the material.
 */
const PLACEMENT: { grid: string; shape: string; round?: boolean; depth: number }[] = [
  { grid: "lg:col-span-4", shape: "aspect-[4/5]", depth: DEPTH.far },
  { grid: "lg:col-span-3 lg:col-start-6 lg:mt-28", shape: "aspect-square", depth: DEPTH.near },
  {
    grid: "lg:col-span-2 lg:col-start-10 lg:mt-10",
    shape: "aspect-square",
    round: true,
    depth: DEPTH.near * 1.4,
  },
  { grid: "lg:col-span-3 lg:col-start-2 lg:-mt-6", shape: "aspect-[4/3]", depth: DEPTH.near / 3 },
  { grid: "lg:col-span-2 lg:col-start-6 lg:mt-16", shape: "aspect-[3/4]", depth: DEPTH.near },
  { grid: "lg:col-span-3 lg:col-start-9 lg:-mt-16", shape: "aspect-[5/4]", depth: DEPTH.far / 3 },
];

/**
 * The sample board: the finishes the hero model is specified in, as physical
 * chips you can turn to the light. Each is captioned like a line on a finishes
 * schedule.
 *
 * Server component: Parallax and Tilt are the client leaves.
 */
export function MaterialBoard() {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:gap-x-10 lg:grid-cols-12 lg:gap-y-20">
      {MATERIALS.map((material, i) => {
        const place = PLACEMENT[i % PLACEMENT.length];
        const corners = place.round ? "rounded-full" : "rounded-sm";
        return (
          // Flat below lg: in two columns there is no composition to give depth to.
          <Parallax
            key={material.id}
            depth={place.depth}
            className={cn(place.grid, "max-lg:transform-none!")}
          >
            <Reveal delay={(i % 3) * 0.06}>
              <Tilt>
                <div
                  role="img"
                  aria-label={`${material.name} sample, ${material.finish.toLowerCase()}`}
                  className={cn(
                    material.swatch,
                    "material-grain shadow-raised w-full overflow-hidden",
                    place.shape,
                    corners,
                  )}
                />
                <TiltGlare className={corners} />
              </Tilt>
              <div className="mt-5 flex gap-4">
                <span className="text-lime-text pt-0.5 text-[10px] tracking-[0.2em] tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-display text-xl tracking-tight">{material.name}</p>
                  <p className="text-muted mt-1 text-sm">{material.finish}</p>
                  <p className="text-muted-light mt-2 text-[10px] tracking-[0.14em] uppercase">
                    {material.use}
                  </p>
                </div>
              </div>
            </Reveal>
          </Parallax>
        );
      })}
    </div>
  );
}
