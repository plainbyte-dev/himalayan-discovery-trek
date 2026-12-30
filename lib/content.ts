// Server-only loader for everything editable in the CMS (keystatic.config.ts → content/*.json).
// Read at build time; each CMS save commits to main and Vercel rebuilds the site.
import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../keystatic.config";
import { destinationPath, regionPath } from "@/lib/format";
import type { Company, Destination, GalleryPhoto, Region, Trip } from "@/lib/trips";

const reader = createReader(process.cwd(), keystaticConfig);

const orNull = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);
const toPhotos = (photos: readonly { image: string | null; alt: string }[]): GalleryPhoto[] =>
  photos.flatMap((p) => (p.image ? [{ src: p.image, alt: p.alt }] : []));
const FEET_PER_METRE = 3.28084;

/** Fails the build with a readable message instead of publishing a broken page. */
function invariant(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(`[content] ${message}`);
}

export type Homepage = {
  hero: { eyebrow: string; title: string; highlight: string; intro: string; button: string };
  popular: { eyebrow: string; title: string; trips: Trip[] };
  journey: { eyebrow: string; title: string; text: string };
  featured: { eyebrow: string; regions: Region[] };
  featuredTrip: Trip | null;
  cta: { eyebrow: string; title: string; text: string; button: string };
};

export type SiteData = {
  company: Company;
  bookingPolicy: string[];
  /** Published trips, in sort order */
  trips: Trip[];
  /** Regions that have at least one published trip */
  regions: Region[];
  /** Destinations that have at least one published trip */
  destinations: Destination[];
  homepage: Homepage;
};

export const getSiteData = cache(async (): Promise<SiteData> => {
  const [tripEntries, regionEntries, destinationEntries, companyEntry, homeEntry] = await Promise.all([
    reader.collections.trips.all(),
    reader.collections.regions.all(),
    reader.collections.destinations.all(),
    reader.singletons.company.read(),
    reader.singletons.homepage.read(),
  ]);
  invariant(companyEntry, "content/company.json is missing (Company info & policies).");
  invariant(homeEntry, "content/homepage.json is missing (Homepage).");

  // Destinations and regions, with their URLs
  const destinationInfo = new Map(
    destinationEntries.map(({ slug, entry }) => [
      slug,
      { slug, name: entry.name, href: destinationPath(slug), sortOrder: entry.sortOrder ?? 100, entry },
    ]),
  );
  const regionInfo = new Map(
    regionEntries.map(({ slug, entry }) => {
      const dest = entry.destination ? destinationInfo.get(entry.destination) : undefined;
      invariant(dest, `Region "${entry.name}" has no valid destination.`);
      return [slug, { slug, name: entry.name, dest, sortOrder: entry.sortOrder ?? 100, entry }];
    }),
  );

  // Trips (published only)
  const trips: Trip[] = tripEntries
    .filter(({ entry }) => entry.status === "published")
    .sort((a, b) => (a.entry.sortOrder ?? 100) - (b.entry.sortOrder ?? 100) || a.slug.localeCompare(b.slug))
    .map(({ slug, entry: t }) => {
      const region = t.region ? regionInfo.get(t.region) : undefined;
      invariant(region, `Trip "${t.name}" has no valid region.`);
      invariant(t.heroImage, `Trip "${t.name}" has no main photo.`);
      return {
        id: slug,
        name: t.name,
        country: region.dest.name,
        destinationSlug: region.dest.slug,
        region: region.name,
        regionSlug: region.slug,
        regionHref: regionPath(region.dest.slug, region.slug),
        durationDays: t.durationDays,
        price: {
          currency: "USD",
          offerPerPerson: t.offerPrice,
          regularPerPerson: t.regularPrice,
          saving: Math.max(0, t.regularPrice - t.offerPrice),
          groupTiers: t.groupTiers.map((g) => ({ pax: g.pax, pricePerPerson: g.pricePerPerson })),
        },
        maxAltitude: {
          meters: t.maxAltitudeMeters,
          feet: t.maxAltitudeFeet ?? Math.round(t.maxAltitudeMeters * FEET_PER_METRE),
          location: t.maxAltitudeLocation,
        },
        difficulty: t.difficulty,
        groupSize: t.groupSize,
        bestSeason: [...t.bestSeason].filter(Boolean),
        startPoint: t.startPoint,
        endPoint: t.endPoint,
        accommodation: t.accommodation,
        meals: t.meals,
        transport: t.transport,
        dailyWalking: orNull(t.dailyWalking),
        distance: orNull(t.distance),
        connectivity: orNull(t.connectivity),
        overview: t.overview,
        highlights: [...t.highlights].filter(Boolean),
        itinerary: t.itinerary.map((d) => ({
          day: d.day,
          title: d.title,
          altitude: orNull(d.altitude),
          altitudeMeters: d.altitudeMeters,
          duration: orNull(d.duration),
          description: d.description,
          photos: toPhotos(d.photos),
        })),
        includes: [...t.includes].filter(Boolean),
        excludes: [...t.excludes].filter(Boolean),
        permits: [...t.permits].filter(Boolean),
        acclimatization: t.acclimatization,
        faqs: t.faqs.map((f) => ({ question: f.question, answer: f.answer })),
        images: { hero: t.heroImage, card: t.cardImage ?? t.heroImage, alt: t.imageAlt },
        gallery: toPhotos(t.gallery),
      };
    });

  // Regions / destinations that have published trips (empty ones get no pages, links or cards)
  const regions: Region[] = [...regionInfo.values()]
    .map(({ slug, name, dest, entry }) => {
      const card = entry.cardImage ?? entry.heroImage;
      return {
        name,
        slug,
        href: regionPath(dest.slug, slug),
        destination: { name: dest.name, slug: dest.slug, href: dest.href },
        headline: orNull(entry.headline),
        description: orNull(entry.description),
        images: {
          hero: entry.heroImage,
          card,
          alt: entry.imageAlt,
          feature: entry.featureImage ?? card,
          featureAlt: entry.featureImage ? orNull(entry.featureImageAlt) ?? entry.imageAlt : entry.imageAlt,
        },
        trips: trips.filter((t) => t.regionSlug === slug),
      };
    })
    .filter((r) => r.trips.length > 0)
    .sort(
      (a, b) =>
        destinationInfo.get(a.destination.slug)!.sortOrder - destinationInfo.get(b.destination.slug)!.sortOrder ||
        regionInfo.get(a.slug)!.sortOrder - regionInfo.get(b.slug)!.sortOrder ||
        a.name.localeCompare(b.name),
    );

  const destinations: Destination[] = [...destinationInfo.values()]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
    .map(({ slug, name, href, entry }) => ({
      name,
      slug,
      href,
      intro: orNull(entry.intro),
      images: { hero: entry.heroImage, alt: entry.imageAlt },
      regions: regions.filter((r) => r.destination.slug === slug),
      trips: trips.filter((t) => t.destinationSlug === slug),
    }))
    .filter((d) => d.trips.length > 0);

  const c = companyEntry;
  const company: Company = {
    name: c.name,
    tagline: orNull(c.tagline),
    location: c.location,
    phone: orNull(c.phone),
    whatsapp: orNull(c.whatsapp),
    email: orNull(c.email),
    tripadvisor: { rating: c.tripadvisorRating ?? 0, reviews: c.tripadvisorReviews ?? 0 },
    social: { facebook: orNull(c.facebook), x: orNull(c.x), instagram: orNull(c.instagram), youtube: orNull(c.youtube) },
  };

  const h = homeEntry;
  const tripById = new Map(trips.map((t) => [t.id, t]));
  const regionBySlug = new Map(regions.map((r) => [r.slug, r]));
  const popularTrips = h.popularTrips.map((id) => tripById.get(id)).filter((t): t is Trip => Boolean(t));
  const homepage: Homepage = {
    hero: { eyebrow: h.heroEyebrow, title: h.heroTitle, highlight: h.heroHighlight, intro: h.heroIntro, button: h.heroButton },
    popular: { eyebrow: h.popularEyebrow, title: h.popularTitle, trips: popularTrips.length ? popularTrips : trips },
    journey: { eyebrow: h.journeyEyebrow, title: h.journeyTitle, text: h.journeyText },
    featured: {
      eyebrow: h.featuredEyebrow,
      regions: h.featuredRegions.map((s) => regionBySlug.get(s)).filter((r): r is Region => Boolean(r)),
    },
    featuredTrip: (h.featuredTrip && tripById.get(h.featuredTrip)) || null,
    cta: { eyebrow: h.ctaEyebrow, title: h.ctaTitle, text: h.ctaText, button: h.ctaButton },
  };

  return {
    company,
    bookingPolicy: [...c.bookingPolicy].filter(Boolean),
    trips,
    regions,
    destinations,
    homepage,
  };
});

export async function getTrip(id: string) {
  return (await getSiteData()).trips.find((t) => t.id === id);
}

export async function getDestination(slug: string) {
  return (await getSiteData()).destinations.find((d) => d.slug === slug);
}

export async function getRegion(destinationSlug: string, regionSlug: string) {
  return (await getSiteData()).regions.find((r) => r.destination.slug === destinationSlug && r.slug === regionSlug);
}
