/** The JV story, from the company profile. Config so the page stays markup-thin. */

export const JV_CONTRIBUTIONS = [
  {
    party: "You bring",
    items: ["The land, contributed as equity", "Clean title and documentation"],
  },
  {
    party: "We bring",
    items: [
      "Design leadership",
      "Development planning",
      "Financial modelling",
      "Investor coordination",
      "Project execution and management",
    ],
  },
] as const;

/** Where the two contributions meet, at the centre of the JV diagram. */
export const JV_PROJECT = {
  title: "The project company",
  detail:
    "A company set up for this one project. It holds the land and the building, under terms both sides sign first.",
} as const;

export const RETURN_OPTIONS = [
  {
    title: "Completed units",
    detail:
      "Finished homes or commercial units in the building, in proportion to what your land is worth to the project.",
  },
  {
    title: "Profit share",
    detail: "An agreed share of the profit, paid as units are sold or let.",
  },
  {
    title: "Fixed cash or hybrid",
    detail: "A fixed cash sum, or a smaller fixed sum plus a share of the profit.",
  },
  {
    title: "Long-term income",
    detail:
      "Under a Build–Operate–Transfer deal, a share of the income while the building is operated, with the building handed to you at the end of the term.",
  },
] as const;

export const ADVANTAGES = [
  "Strong understanding of land economics and development feasibility",
  "Design creativity combined with financial discipline",
  "Proven experience structuring bankable JV and BOT models",
  "Documentation that stands up to investors and institutions",
  "Local market intelligence with an international design outlook",
] as const;
