import { allTreksPath, whatsappHref } from "@/lib/format";

export const siteUrl = "https://himalayandiscoverytrek.com";

export type NavLink = {
  label: string;
  href: string;
};

export type SocialLink = {
  name: "Facebook" | "X" | "Instagram" | "WhatsApp" | "YouTube";
  href: string;
};

export type ContactItem = {
  label: string;
  /** tel:, mailto: or map link; omit for plain text */
  href?: string;
};

export type Affiliation = {
  name: string;
  /** Short label shown in the placeholder badge until a logo is added */
  short: string;
  /** e.g. "/images/taan.svg" (transparent SVG/PNG works best) */
  logo?: string;
};

/**
 * Main menu, root-relative so it works from every page. "Destinations" goes straight to the
 * destination page while there is only one, or to the /destinations index once there are several.
 */
export function buildNavLinks(destinations: { slug: string; href: string }[]): NavLink[] {
  const [first] = destinations;
  const single = destinations.length === 1;
  return [
    { label: "Destinations", href: single ? first.href : "/destinations" },
    ...(first ? [{ label: "Treks", href: single ? allTreksPath(first.slug) : "/destinations" }] : []),
    { label: "Stories", href: "/#journey" },
    // Blog link hidden while the blog section on the homepage is commented out
    // { label: "Blog", href: "/#stories" },
  ];
}

/** Social profiles from Company info (empty fields are hidden); WhatsApp uses the company number. */
export function buildSocialLinks(company: {
  whatsapp: string | null;
  social: { facebook: string | null; x: string | null; instagram: string | null; youtube: string | null };
}): SocialLink[] {
  const links: (SocialLink | null)[] = [
    company.social.facebook ? { name: "Facebook", href: company.social.facebook } : null,
    company.social.x ? { name: "X", href: company.social.x } : null,
    company.social.instagram ? { name: "Instagram", href: company.social.instagram } : null,
    company.whatsapp ? { name: "WhatsApp", href: whatsappHref(company.whatsapp) } : null,
    company.social.youtube ? { name: "YouTube", href: company.social.youtube } : null,
  ];
  return links.filter((l): l is SocialLink => l !== null);
}

export const affiliations: Affiliation[] = [
  {
    name: "Government of Nepal, Ministry of Culture, Tourism & Civil Aviation",
    short: "GoN",
    logo: "/images/govnep-emblem.png",
  },
  { name: "Nepal Tourism Board", short: "NTB", logo: "/images/ntb.svg" },
  { name: "Trekking Agencies' Association of Nepal", short: "TAAN", logo: "/images/taan.svg" },
  { name: "Nepal Mountaineering Association", short: "NMA", logo: "/images/nma.svg" },
];

// Company listing on Tripadvisor (location ID 13998083, used by lib/tripadvisor.ts)
export const tripadvisorHref =
  "https://www.tripadvisor.com/Attraction_Review-g293890-d13998083-Reviews-Himalayan_Discovery_Trek-Kathmandu_Kathmandu_Valley_Bagmati_Zone_Central_Region.html";
