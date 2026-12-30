"use client";

import { useState } from "react";
import { ArrowRight, Bed, CalendarDays, Check, Compass, MessageCircle, Plane, Users, Utensils } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { SaveBadge } from "@/components/trips/TripCard";
import { formatPrice, paxLabel, whatsappHref } from "@/lib/format";

type Tier = { pax: string; pricePerPerson: number };

type BookingBoxProps = {
  tripId: string;
  tripName: string;
  durationDays: number;
  /** e.g. "Kathmandu to Lukla" */
  routeLabel: string;
  bestSeason: string;
  groupSize: string;
  includes: string[];
  offerPrice: number;
  regularPrice: number;
  /** Only tiers with a price; null tiers are removed upstream */
  tiers: Tier[];
  policy: string[];
  whatsapp: string | null;
  /** Server-rendered Tripadvisor rating badge */
  tripadvisorBadge?: React.ReactNode;
};

/** Icon tiles for the big-ticket inclusions; each shows only if the trip's own list mentions it. */
const PERKS = [
  { icon: Plane, label: "Flights", match: /flight/i },
  { icon: Bed, label: "Stay", match: /hotel|teahouse|lodge|accommodation/i },
  { icon: Utensils, label: "Meals", match: /meal/i },
  { icon: Compass, label: "Guide", match: /guide|trek leader/i },
];

/**
 * Booking panel (sticky sidebar on desktop, in-flow on mobile) plus a fixed mobile
 * bottom bar. Both share the selected group size.
 */
export default function BookingBox({
  tripId,
  tripName,
  durationDays,
  routeLabel,
  bestSeason,
  groupSize,
  includes,
  offerPrice,
  regularPrice,
  tiers,
  policy,
  whatsapp,
  tripadvisorBadge,
}: BookingBoxProps) {
  const { open } = useEnquiry();
  // Default to the tier matching the advertised offer price, else the first
  const [tierIndex, setTierIndex] = useState(() => Math.max(0, tiers.findIndex((t) => t.pricePerPerson === offerPrice)));
  const tier = tiers[tierIndex];
  const price = tier?.pricePerPerson ?? offerPrice;

  const perks = PERKS.filter((p) => includes.some((item) => p.match.test(item)));

  const book = () => open({ mode: "booking", tripId, groupSize: tier?.pax });
  const enquiryHref = whatsapp
    ? whatsappHref(whatsapp, `Hi, I'm interested in the ${tripName}${tier ? ` for ${paxLabel(tier.pax)}` : ""}.`)
    : null;

  return (
    <>
      <section aria-label="Book this trek" className="rounded-3xl border border-line bg-white p-6 shadow-xl shadow-navy/10 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-2xl font-bold text-navy">{durationDays} days</p>
            <p className="mt-0.5 text-sm text-slate">{routeLabel}</p>
          </div>
          <SaveBadge amount={regularPrice - price} />
        </div>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
          <span className="text-4xl font-bold leading-none tracking-tight text-navy" aria-live="polite">
            {formatPrice(price)}
          </span>
          {regularPrice > price && (
            <s className="text-muted">
              <span className="sr-only">regular price </span>
              {formatPrice(regularPrice)}
            </s>
          )}
        </p>
        <p className="mt-1 text-sm text-slate">per person{tier ? ` · ${paxLabel(tier.pax)}` : ""}</p>

        <ul className="mt-5 space-y-2 text-sm text-slate">
          {bestSeason && (
            <li className="flex items-center gap-2.5">
              <CalendarDays className="h-4 w-4 shrink-0 text-saffron-text" aria-hidden="true" />
              Best season {bestSeason}
            </li>
          )}
          <li className="flex items-center gap-2.5">
            <Users className="h-4 w-4 shrink-0 text-saffron-text" aria-hidden="true" />
            Group size {groupSize}
          </li>
        </ul>

        {tripadvisorBadge && <div className="mt-5">{tripadvisorBadge}</div>}

        {perks.length > 0 && (
          <ul aria-label="Included" className="mt-5 flex divide-x divide-line rounded-2xl border border-line py-4">
            {perks.map(({ icon: Icon, label }) => (
              <li key={label} className="flex-1 text-center text-xs font-semibold text-navy">
                <Icon className="mx-auto mb-1.5 h-5 w-5" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        )}

        {tiers.length > 1 && (
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-navy">Group size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {tiers.map((t, i) => {
                const selected = i === tierIndex;
                return (
                  <button
                    key={t.pax}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${paxLabel(t.pax)}, ${formatPrice(t.pricePerPerson)} per person`}
                    onClick={() => setTierIndex(i)}
                    className={`min-w-[3.25rem] rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                      selected ? "bg-navy text-white" : "bg-glacier text-navy hover:bg-glacier-300/60"
                    }`}
                  >
                    {t.pax.replace("-", "–")}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-6 grid gap-3">
          <button type="button" onClick={book} className="btn-primary w-full">
            Book Now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {enquiryHref && (
            <a href={enquiryHref} target="_blank" rel="noopener noreferrer" className="btn-outline w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
          )}
        </div>

        {policy.length > 0 && (
          <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-slate">
            {policy.map((point) => (
              <li key={point} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Mobile bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-5 py-3 shadow-[0_-6px_20px_rgba(14,42,71,0.08)] backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <p className="leading-tight">
            <span className="text-xs text-muted">from </span>
            <span className="font-display text-3xl text-navy">{formatPrice(price)}</span>
            <span className="block text-xs text-slate">per person{tier ? ` · ${paxLabel(tier.pax)}` : ""}</span>
          </p>
          <button type="button" onClick={book} className="btn-primary">
            Book Now
          </button>
        </div>
      </div>
    </>
  );
}
