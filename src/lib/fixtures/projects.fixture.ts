import type { Project } from "@/types/project";

/**
 * Project content seeded from the Design Oasis company profile: the words, the
 * facts and the renders all come from it. The renders sit in `public/projects/`
 * and swap out here without touching a component.
 *
 * Nothing outside `lib/data/` may import this file.
 */

const render = (name: string) => `/projects/${name}.jpg`;

export const PROJECTS_FIXTURE: Project[] = [
  {
    id: "kano-golf-resort",
    slug: "kano-golf-resort",
    title: "Kano Golf Resort",
    location: "Kano State",
    year: "2025",
    sector: "resort",
    status: "IN_DESIGN",
    models: ["BOT", "JV"],
    featured: true,
    summary: "A 22-hectare golf and hospitality development in Kano State.",
    body: [
      "The plan includes a hotel of more than 200 rooms, an 18-hole golf course, a wellness centre and event facilities.",
      "The landowner puts the land into a joint venture as equity. The resort will be built and run under a Build–Operate–Transfer agreement.",
    ],
    facts: [
      { label: "Site area", value: "22 hectares" },
      { label: "Hotel rooms", value: "200+" },
      { label: "Golf", value: "18 holes" },
      { label: "Structure", value: "BOT + JV" },
    ],
    cover: {
      src: render("kano-golf-resort"),
      alt: "Aerial render of the resort: twin hotel towers around a lake, the clubhouse ring and fairways beyond",
    },
    gallery: [
      {
        src: render("kano-golf-resort"),
        alt: "Masterplan render of the hotel, clubhouse and golf course from above",
      },
    ],
  },
  {
    id: "central-area-tower",
    slug: "central-area-tower",
    title: "Central Area Tower",
    location: "Central Area, Abuja",
    year: "2025",
    sector: "mixed-use",
    status: "IN_PROGRESS",
    models: ["JV"],
    featured: true,
    summary:
      "A 12-floor mixed-use building in Abuja's Central Area, with an electric-vehicle showroom, shops, serviced apartments and homes.",
    body: [
      "Twelve floors hold four uses: an electric-vehicle showroom, retail space, serviced apartments and private residences.",
      "The project is a joint venture, and the landowner holds equity in it.",
    ],
    facts: [
      { label: "Floors", value: "12" },
      { label: "Uses", value: "4" },
      { label: "Structure", value: "JV, landowner equity" },
    ],
    cover: {
      src: render("central-area-tower"),
      alt: "Render of the glazed frontage with a fountain plaza and shopfronts at street level",
    },
    gallery: [
      {
        src: render("central-area-tower"),
        alt: "Street-level render of the retail frontage and arrival plaza",
      },
      {
        src: render("central-area-tower-site"),
        alt: "The concrete frame under construction, balconies in place and an excavator on site",
        orientation: "portrait",
      },
    ],
  },
  {
    id: "katampe-villas",
    slug: "katampe-villas",
    title: "Katampe Extension Villas",
    location: "Katampe Extension, Abuja",
    year: "2024",
    sector: "residential",
    status: "COMPLETED",
    models: ["DESIGN_BUILD"],
    featured: true,
    summary: "High-end detached villas in Katampe Extension, Abuja, designed around privacy.",
    body: [
      "Fully detached villas on a premium plot in Katampe Extension. The design puts privacy first and is meant to hold its value over time.",
    ],
    facts: [
      { label: "Type", value: "Fully detached villas" },
      { label: "Location", value: "Katampe Extension" },
    ],
    cover: {
      src: render("katampe-villas"),
      alt: "Aerial render of detached villas set in trees around a lake with a fountain",
    },
    gallery: [
      {
        src: render("katampe-villas"),
        alt: "The estate from above, with villas on their own landscaped plots",
      },
      {
        src: render("katampe-villas-living"),
        alt: "Living room in white and grey with full-height glazing and sheer curtains",
      },
    ],
  },
  {
    id: "maitama-boutique-hotels",
    slug: "maitama-boutique-hotels",
    title: "Maitama Boutique Hotels",
    location: "Maitama, Abuja",
    year: "2024",
    sector: "hospitality",
    status: "IN_PROGRESS",
    models: ["BOT", "ADVISORY"],
    summary:
      "Boutique hotels in Maitama, Abuja, planned with detailed revenue models and phased Build–Operate–Transfer agreements.",
    body: [
      "Small, high-end hotels in Maitama. Each one was planned against its own revenue model, with the Build–Operate–Transfer agreement set up in phases.",
    ],
    facts: [
      { label: "Type", value: "Boutique hotels" },
      { label: "Structure", value: "Phased BOT" },
      { label: "Location", value: "Maitama" },
    ],
    cover: {
      src: render("maitama-boutique-hotels"),
      alt: "Hotel lobby render with a tiered glass chandelier, low lounge seating and full-height glazing",
    },
    gallery: [
      {
        src: render("maitama-boutique-hotels"),
        alt: "Lobby lounge under a coffered ceiling",
      },
    ],
  },
  {
    id: "gwarinpa-terraces",
    slug: "gwarinpa-terraces",
    title: "Gwarinpa Terraces",
    location: "Gwarinpa, Abuja",
    year: "2023",
    sector: "residential",
    status: "COMPLETED",
    models: ["DESIGN_BUILD"],
    summary: "Five terraced houses in a modern European style in Gwarinpa, Abuja.",
    body: [
      "A row of five terraced houses in a modern European style, in an established part of Gwarinpa.",
    ],
    facts: [
      { label: "Units", value: "5" },
      { label: "Type", value: "Terraced houses" },
    ],
    cover: {
      src: render("gwarinpa-terraces"),
      alt: "Render of the white terrace frontage with tall windows and black iron balconies",
    },
    gallery: [
      {
        src: render("gwarinpa-terraces"),
        alt: "The five houses along the street, with parking on a paved forecourt",
      },
      {
        src: render("gwarinpa-terraces-entrance"),
        alt: "One house front, its door and balconies centred on the elevation",
      },
    ],
  },
  {
    id: "rail-terminals",
    slug: "rail-terminals",
    title: "High-Speed Rail Terminals",
    location: "Six sites across Nigeria",
    year: "2023",
    sector: "institutional",
    status: "COMPLETED",
    models: ["DESIGN"],
    summary: "Six high-speed rail terminals designed for stations across Nigeria.",
    body: [
      "Design Oasis designed six major terminal buildings for high-speed rail stations in different parts of the country.",
    ],
    facts: [
      { label: "Terminals", value: "6" },
      { label: "Scope", value: "Architectural design" },
    ],
    cover: {
      src: render("rail-terminals"),
      alt: "Aerial render of a terminal with a sweeping white roof over the platforms, in the city",
    },
    gallery: [
      {
        src: render("rail-terminals"),
        alt: "Terminal roof and forecourt from above",
      },
    ],
  },
];
