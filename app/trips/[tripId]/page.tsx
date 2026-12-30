import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import AltitudeProfile from "@/components/trips/AltitudeProfile";
import BookingBox from "@/components/trips/BookingBox";
import Itinerary from "@/components/trips/Itinerary";
import RelatedTrips from "@/components/trips/RelatedTrips";
import TripGallery from "@/components/trips/TripGallery";
import {
  FaqList,
  Highlights,
  IncludesExcludes,
  KeyFacts,
  PermitsAcclimatization,
  Section,
  TripDetails,
} from "@/components/trips/TripSections";
import TripadvisorReviews, { TripadvisorBadge } from "@/components/TripadvisorReviews";
import { tripadvisorFallback } from "@/data/contact";
import { siteUrl } from "@/data/site";
import { getSiteData, getTrip } from "@/lib/content";
import {
  altitudePoints,
  destinationPath,
  pricedTiers,
  similarTrips,
  toSummary,
  tripMetaDescription,
  tripPath,
  type Company,
  type Trip,
} from "@/lib/trips";

type Props = { params: Promise<{ tripId: string }> };

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getSiteData()).trips.map((t) => ({ tripId: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trip = await getTrip((await params).tripId);
  if (!trip) return {};
  const { company } = await getSiteData();
  const title = `${trip.name} – ${trip.durationDays} Days | ${company.name}`;
  const description = tripMetaDescription(trip);
  const image = trip.images;
  return {
    title,
    description,
    alternates: { canonical: tripPath(trip) },
    openGraph: {
      type: "website",
      url: tripPath(trip),
      title,
      description,
      images: [{ url: image.hero, alt: image.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.hero] },
  };
}

/** schema.org TouristTrip, built only from the trip data. */
function tripJsonLd(trip: Trip, company: Company) {
  const url = `${siteUrl}${tripPath(trip)}`;
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: trip.name,
    description: trip.overview,
    url,
    image: `${siteUrl}${trip.images.hero}`,
    touristType: "Trekking",
    itinerary: {
      "@type": "ItemList",
      numberOfItems: trip.itinerary.length,
      itemListElement: trip.itinerary.map((d, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `Day ${d.day}: ${d.title}`,
        description: d.description,
      })),
    },
    offers: {
      "@type": "Offer",
      price: trip.price.offerPerPerson,
      priceCurrency: trip.price.currency,
      url,
    },
    provider: {
      "@type": "TravelAgency",
      name: company.name,
      url: siteUrl,
      ...(company.phone && { telephone: company.phone }),
      ...(company.email && { email: company.email }),
      address: { "@type": "PostalAddress", streetAddress: company.location, addressCountry: "NP" },
    },
  };
}

export default async function TripPage({ params }: Props) {
  const trip = await getTrip((await params).tripId);
  if (!trip) notFound();
  const { company, bookingPolicy, trips } = await getSiteData();

  const points = altitudePoints(trip);
  const similar = similarTrips(trip, trips, 8); // enough to fill the strip on wide screens

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd(trip, company)).replace(/</g, "\\u003c") }}
      />

      <TripGallery hero={{ src: trip.images.hero, alt: trip.images.alt }} photos={trip.gallery} />

      <div className="container-page grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,30%)] lg:gap-16 lg:py-14">
        <div className="min-w-0 space-y-14 lg:space-y-16">
          <header>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-slate">
                <li>
                  <Link href={destinationPath(trip.destinationSlug)} className="rounded hover:text-navy hover:underline">
                    {trip.country}
                  </Link>
                </li>
                <li className="flex items-center gap-1">
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <Link href={trip.regionHref} className="rounded hover:text-navy hover:underline">
                    {trip.region}
                  </Link>
                </li>
                <li aria-current="page" className="flex items-center gap-1 font-medium text-navy">
                  <ChevronRight className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
                  {trip.name}
                </li>
              </ol>
            </nav>
            <h1 className="mt-4 font-display text-5xl leading-none text-navy sm:text-6xl lg:text-7xl">{trip.name}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate">{trip.overview}</p>
            <KeyFacts trip={trip} />
          </header>

          <Section id="overview" title="Trip Overview">
            {trip.highlights.length > 0 && <Highlights items={trip.highlights} />}
            <TripDetails trip={trip} />
          </Section>

          <Section id="includes" title="What's Included">
            <IncludesExcludes includes={trip.includes} excludes={trip.excludes} />
          </Section>

          <Section id="itinerary" title="Itinerary">
            <Itinerary days={trip.itinerary} />
          </Section>

          {/* A line needs at least two points; trips with fewer listed altitudes skip the chart */}
          {points.length >= 2 && (
            <Section title="How High You'll Go">
              <AltitudeProfile points={points} totalDays={trip.durationDays} />
            </Section>
          )}

          <Section id="permits" title="Permits & Acclimatization">
            <PermitsAcclimatization permits={trip.permits} acclimatization={trip.acclimatization} />
          </Section>

          {trip.faqs.length > 0 && (
            <Section id="faqs" title="FAQs">
              <FaqList faqs={trip.faqs} />
            </Section>
          )}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <BookingBox
            tripId={trip.id}
            tripName={trip.name}
            durationDays={trip.durationDays}
            routeLabel={
              trip.startPoint === trip.endPoint
                ? `Starts and ends in ${trip.startPoint}`
                : `${trip.startPoint} to ${trip.endPoint}`
            }
            bestSeason={trip.bestSeason.join(", ")}
            groupSize={trip.groupSize}
            includes={trip.includes}
            offerPrice={trip.price.offerPerPerson}
            regularPrice={trip.price.regularPerPerson}
            tiers={pricedTiers(trip)}
            policy={bookingPolicy}
            whatsapp={company.whatsapp}
            tripadvisorBadge={
              <TripadvisorBadge fallback={tripadvisorFallback(company)} />
            }
          />
        </aside>
      </div>

      <TripadvisorReviews />

      {similar.length > 0 && (
        <RelatedTrips eyebrow="You may also like" title="Similar Treks" trips={similar.map(toSummary)} />
      )}
    </>
  );
}
