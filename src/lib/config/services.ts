/**
 * The three business lines, from the company profile. `project` names the
 * scheme that shows each one best; the services page pictures it.
 */
export const SERVICES = [
  {
    id: "development",
    title: "Real estate development",
    project: "central-area-tower",
    summary:
      "We develop land with its owner as a partner, from the first feasibility study to a finished building.",
    points: [
      "Landowner–developer joint ventures",
      "Equity-based land contribution models",
      "Profit-sharing and unit-allocation structures",
      "Full lifecycle management, concept to completion",
    ],
  },
  {
    id: "design-build",
    title: "Design and build",
    project: "gwarinpa-terraces",
    summary:
      "We design the building and manage its construction under one contract, so you deal with one company from start to finish.",
    points: [
      "End-to-end delivery under single-point responsibility",
      "Cost planning and value engineering",
      "Contractor coordination and construction supervision",
      "Quality control and timeline management",
    ],
  },
  {
    id: "architecture",
    title: "Architecture and master planning",
    project: "katampe-villas",
    summary: "Building design and master planning, from a single villa to a 22-hectare resort.",
    points: [
      "Conceptual and schematic design",
      "Urban and estate master planning",
      "Luxury residential, hospitality and mixed-use design",
      "Sustainable and green design integration",
      "3D visualisation, rendering and project branding",
    ],
  },
] as const;
