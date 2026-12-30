import { formatNumber } from "@/lib/format";
import { daysRange, tripStats, type Region } from "@/lib/trips";

const firstSentence = (text: string) => text.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? text;

/**
 * Headline + one-line description for a region, from its CMS entry. Empty fields fall back to
 * text built from the region's trips, so a new region never shows blank copy.
 */
export function regionCopy(region: Region) {
  const s = tripStats(region.trips);
  return {
    headline: region.headline ?? `The ${region.name} Region`,
    description: region.description
      ? firstSentence(region.description)
      : `${region.trips.map((t) => t.name).join(" and ")}: ${daysRange(s.minDays, s.maxDays)}, up to ${formatNumber(s.highest)} m.`,
  };
}
