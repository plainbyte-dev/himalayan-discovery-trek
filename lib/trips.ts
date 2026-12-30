// Content types and pure helpers. The data itself is loaded from the CMS files by lib/content.ts.
export * from "@/lib/format";

export type GroupTier = { pax: string; pricePerPerson: number | null };

export type TripPrice = {
  currency: string;
  offerPerPerson: number;
  regularPerPerson: number;
  saving: number;
  groupTiers: GroupTier[];
};

export type ItineraryDay = {
  day: number;
  title: string;
  /** Display string, may carry a place name, e.g. "5,140 m (Gorak Shep)" */
  altitude: string | null;
  altitudeMeters: number | null;
  duration: string | null;
  description: string;
  photos: GalleryPhoto[];
};

export type GalleryPhoto = { src: string; alt: string };

export type Faq = { question: string; answer: string };

export type Photo = { hero: string; card: string; alt: string };

export type Trip = {
  id: string;
  name: string;
  /** Destination (country) name, e.g. "Nepal" */
  country: string;
  destinationSlug: string;
  /** Region name, e.g. "Everest" */
  region: string;
  regionSlug: string;
  regionHref: string;
  durationDays: number;
  price: TripPrice;
  maxAltitude: { meters: number; feet: number; location: string };
  difficulty: string;
  groupSize: string;
  bestSeason: string[];
  startPoint: string;
  endPoint: string;
  accommodation: string;
  meals: string;
  transport: string;
  dailyWalking: string | null;
  distance: string | null;
  connectivity: string | null;
  overview: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  includes: string[];
  excludes: string[];
  permits: string[];
  acclimatization: string;
  faqs: Faq[];
  images: Photo;
  /** Extra photos shown around the main one */
  gallery: GalleryPhoto[];
};

export type Company = {
  name: string;
  tagline: string | null;
  location: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  tripadvisor: { rating: number; reviews: number };
  social: { facebook: string | null; x: string | null; instagram: string | null; youtube: string | null };
};

export type Region = {
  name: string;
  slug: string;
  href: string;
  destination: { name: string; slug: string; href: string };
  headline: string | null;
  description: string | null;
  images: Photo & { feature: string; featureAlt: string };
  trips: Trip[];
};

export type Destination = {
  name: string;
  slug: string;
  href: string;
  intro: string | null;
  images: { hero: string; alt: string };
  regions: Region[];
  trips: Trip[];
};

/** Other trips in the same region first, topped up from other regions to reach `min`. */
export function similarTrips(trip: Trip, allTrips: Trip[], min = 3): Trip[] {
  const others = allTrips.filter((t) => t.id !== trip.id);
  const sameRegion = others.filter((t) => t.regionSlug === trip.regionSlug);
  const fill = others.filter((t) => t.regionSlug !== trip.regionSlug).slice(0, Math.max(0, min - sameRegion.length));
  return [...sameRegion, ...fill];
}

/** Headline numbers for a set of trips (used for region rows, heroes and the stats strip). */
export function tripStats(trips: Trip[]) {
  const days = trips.map((t) => t.durationDays);
  return {
    count: trips.length,
    minDays: Math.min(...days),
    maxDays: Math.max(...days),
    highest: Math.max(...trips.map((t) => t.maxAltitude.meters)),
    fromPrice: Math.min(...trips.map((t) => t.price.offerPerPerson)),
    seasons: Array.from(new Set(trips.flatMap((t) => t.bestSeason))),
  };
}

export const daysRange = (min: number, max: number) => (min === max ? `${min} days` : `${min}–${max} days`);

/** Group tiers that actually have a price (empty tiers are hidden). */
export const pricedTiers = (trip: Trip) =>
  trip.price.groupTiers.filter((t): t is { pax: string; pricePerPerson: number } => t.pricePerPerson !== null);

/** Itinerary points for the altitude chart (days without a number are skipped). */
export const altitudePoints = (trip: Trip) =>
  trip.itinerary
    .filter((d): d is ItineraryDay & { altitudeMeters: number } => d.altitudeMeters !== null)
    .map((d) => ({ day: d.day, meters: d.altitudeMeters, title: d.title }));

/** SEO description from the trip overview, kept within ~160 characters. */
export function tripMetaDescription(trip: Trip) {
  const text = trip.overview.trim();
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).replace(/\s+\S*$/, "")}…`;
}

/** The fields a trip card needs; keeps client payloads small. */
export type TripSummary = Pick<Trip, "id" | "name" | "region" | "durationDays" | "difficulty" | "price"> & {
  maxAltitude: Pick<Trip["maxAltitude"], "meters">;
  image: { card: string; alt: string };
};

export const toSummary = ({ id, name, region, durationDays, difficulty, price, maxAltitude, images }: Trip): TripSummary => ({
  id,
  name,
  region,
  durationDays,
  difficulty,
  price,
  maxAltitude: { meters: maxAltitude.meters },
  image: { card: images.card, alt: images.alt },
});
