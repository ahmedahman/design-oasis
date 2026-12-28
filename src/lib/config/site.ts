/**
 * The canonical origin used for metadataBase, canonical URLs and OG tags.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_SITE_URL  — set this once the real domain is live.
 *   2. VERCEL_URL            — the deploy's own URL, so preview links share
 *                              correctly instead of pointing at a domain that
 *                              does not exist yet.
 *   3. localhost             — development.
 */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NEXT_PUBLIC_VERCEL_URL) return `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/** Single source of truth for brand copy and contact points. */
export const SITE = {
  name: "Design Oasis",
  legalName: "Design Oasis Limited",
  shortName: "Design Oasis",
  /** The company's own motto, from its profile. Footer only. */
  tagline: "Sustainability · Innovation · Value",
  /** What the firm is, in the few words a browser tab or a search result shows. */
  summary: "Architecture and real estate development in Abuja",
  description:
    "Design Oasis is an architecture and real estate development firm in Maitama, Abuja. We design and build homes, hotels, offices and mixed-use buildings, often in a joint venture with the landowner.",
  url: resolveSiteUrl(),
  email: "designoasislimited@gmail.com",
  phoneDisplay: "+234 817 556 2004",
  /** E.164 without the leading + — used for tel: and wa.me links. */
  phoneE164: "2348175562004",
  whatsapp: "2348175562004",
  address: {
    street: "6D Osara Lane",
    district: "Maitama",
    city: "Abuja",
    region: "FCT",
    country: "Nigeria",
  },
  addressLine: "6D Osara Lane, Maitama, Abuja, FCT",
  /** A maps search for the address, so it opens in whatever maps app the visitor uses. */
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("6D Osara Lane, Maitama, Abuja, Nigeria")}`,
  founded: "2019",
  social: {
    instagram: "https://instagram.com/designoasislimited",
    linkedin: "https://linkedin.com/company/designoasislimited",
  },
} as const;
