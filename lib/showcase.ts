// Server-side builders that turn CMS content into props for the shared homepage components.
import type { FeaturedTrekProps } from "@/components/FeaturedTrek";
import type { ShowcaseItem } from "@/components/TreksShowcase";
import { regionCopy } from "@/data/regions";
import { daysRange, formatNumber, tripPath, tripStats, type Region, type Trip } from "@/lib/trips";

/** Props for the FeaturedTrek photo banner. */
export function featuredTrek(trip: Trip): FeaturedTrekProps {
  return {
    title: trip.name,
    days: trip.durationDays,
    difficulty: trip.difficulty,
    maxAltitude: `${formatNumber(trip.maxAltitude.meters)} m`,
    href: tripPath(trip),
    image: trip.images.hero,
    alt: trip.images.alt,
  };
}

/** Homepage "Featured Treks" rows: full region description and the region's homepage photo. */
export function homepageShowcase(regions: Region[]): ShowcaseItem[] {
  return regions.map((region) => ({
    key: region.slug,
    eyebrow: `${region.name} Region`,
    title: regionCopy(region).headline,
    description: region.description ?? regionCopy(region).description,
    href: region.href,
    linkLabel: `Explore ${region.name}`,
    image: region.images.feature,
    alt: region.images.featureAlt,
  }));
}

/** One row per region on a destination page. */
export function regionShowcase(regions: Region[]): ShowcaseItem[] {
  return regions.map((region) => {
    const copy = regionCopy(region);
    const s = tripStats(region.trips);
    return {
      key: region.slug,
      eyebrow: `${region.name} Region`,
      title: copy.headline,
      description: copy.description,
      detail: `${s.count} ${s.count === 1 ? "trek" : "treks"} · ${daysRange(s.minDays, s.maxDays)}`,
      href: region.href,
      linkLabel: `Explore ${region.name}`,
      image: region.images.card,
      alt: region.images.alt,
    };
  });
}
