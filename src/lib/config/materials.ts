/**
 * The finishes palette — the six materials the hero's study model is built
 * from, shown on the home page as a sample board.
 *
 * `swatch` is the CSS utility that paints it (globals.css), which reads the
 * same `--color-material-*` tokens the WebGL model does. Change a finish there
 * and the board and the building change together.
 *
 * Specification lines are written the way they would appear on a finishes
 * schedule: what it is, how it is finished, where it goes.
 */
export const MATERIALS = [
  {
    id: "travertine",
    name: "Travertine",
    finish: "Honed and filled",
    use: "Ground-floor podium, spine wall, vanity tops",
    swatch: "material-travertine",
  },
  {
    id: "oak",
    name: "White oak",
    finish: "Rift-sawn, oiled",
    use: "Upper floors, façade fins, kitchen joinery",
    swatch: "material-oak",
  },
  {
    id: "brass",
    name: "Brass",
    finish: "Brushed, unlacquered",
    use: "Lamp stems, pendant drops, the bathroom mirror",
    swatch: "material-brass",
  },
  {
    id: "plaster",
    name: "Lime plaster",
    finish: "Hand-trowelled",
    use: "Internal partitions and the street-side wall",
    swatch: "material-plaster",
  },
  {
    id: "linen",
    name: "Linen",
    finish: "Stonewashed",
    use: "Upholstery, bedding, rugs",
    swatch: "material-linen",
  },
  {
    id: "walnut",
    name: "Walnut",
    finish: "Satin lacquer",
    use: "Headboards, wardrobes, shelving, dining chairs",
    swatch: "material-walnut",
  },
] as const;
