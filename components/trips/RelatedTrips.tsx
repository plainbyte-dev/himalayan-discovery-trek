"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Clock, MapPin } from "lucide-react";
import Reveal from "@/components/Reveal";
import { formatPrice, tripPath } from "@/lib/format";
import type { TripSummary } from "@/lib/trips";

/** Repeating scatter: tilted and dropped, straight, tilted the other way, straight. */
const TILTS = ["translate-y-8 -rotate-[4deg]", "", "translate-y-8 rotate-[4deg]", ""];

/** Side padding of .container-page, so the first card lines up with the heading while the strip runs edge to edge. */
const GUTTER =
  "px-5 scroll-px-5 sm:px-8 sm:scroll-px-8 md:px-20 md:scroll-px-20 2xl:px-24 2xl:scroll-px-24 min-[1920px]:px-[calc((100vw-1920px)/2+6rem)] min-[1920px]:scroll-px-[calc((100vw-1920px)/2+6rem)]";

type RelatedTripsProps = { eyebrow: string; title: string; trips: TripSummary[] };

/** Full-width strip of scattered polaroid-style trip cards; swipe, scroll or use the arrows. */
export default function RelatedTrips({ eyebrow, title, trips }: RelatedTripsProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges]);

  const scroll = (direction: 1 | -1) => {
    const el = listRef.current;
    const [first, second] = Array.from(el?.children ?? []) as HTMLElement[];
    if (!el || !first) return;
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: step * direction, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // aria-disabled rather than disabled, so keyboard focus isn't lost on reaching an end
  const arrowClass =
    "flex h-12 w-12 items-center justify-center rounded-full border border-navy bg-navy text-white transition hover:bg-navy-700 aria-disabled:cursor-default aria-disabled:border-navy/25 aria-disabled:bg-transparent aria-disabled:text-navy/40 sm:h-14 sm:w-14";

  return (
    <section aria-label={title} className="overflow-hidden bg-glacier py-20 lg:py-28">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-block rounded-full border border-navy/15 bg-white px-5 py-2 text-xs font-medium text-navy sm:text-sm">
              {eyebrow}
            </p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl">{title}</h2>
          </div>
          {!(edges.start && edges.end) && (
            <div className="flex gap-3">
              <button
                type="button"
                aria-label="Previous treks"
                aria-disabled={edges.start}
                onClick={() => scroll(-1)}
                className={arrowClass}
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next treks"
                aria-disabled={edges.end}
                onClick={() => scroll(1)}
                className={arrowClass}
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </Reveal>
      </div>

      {/* Vertical padding leaves room for the tilted corners and shadows inside the scroll area */}
      <ul
        ref={listRef}
        onScroll={updateEdges}
        className={`relative mt-4 flex snap-x gap-6 overflow-x-auto pb-20 pt-8 [scrollbar-width:none] lg:gap-8 [&::-webkit-scrollbar]:hidden ${GUTTER}`}
      >
        {trips.map((trip, i) => (
          <li key={trip.id} className="w-[270px] shrink-0 snap-start sm:w-[320px]">
            <RelatedCard trip={trip} className={TILTS[i % TILTS.length]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RelatedCard({ trip, className }: { trip: TripSummary; className: string }) {
  return (
    <article
      className={`group relative rounded-3xl bg-white p-2 shadow-xl shadow-navy/10 transition duration-500 focus-within:translate-y-0 focus-within:rotate-0 hover:translate-y-0 hover:rotate-0 hover:shadow-2xl hover:shadow-navy/20 ${className}`}
    >
      <div className="relative isolate aspect-[11/12] overflow-hidden rounded-2xl bg-navy">
        <Image
          src={trip.image.card}
          alt={trip.image.alt}
          fill
          sizes="320px"
          className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 to-transparent to-45%" />
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 text-sm text-white">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {trip.durationDays} days
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {trip.region}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 px-3 pb-3 pt-4">
        <div className="min-w-0">
          <h3 className="line-clamp-2 min-h-[2.5em] text-lg font-semibold leading-tight text-navy">
            {/* Stretched link: the whole card is one click target */}
            <a
              href={tripPath(trip)}
              className="after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:ring-0 focus-visible:after:ring-2 focus-visible:after:ring-saffron"
            >
              {trip.name}
            </a>
          </h3>
          <p className="mt-1 text-sm text-slate">
            from <span className="font-semibold text-navy">{formatPrice(trip.price.offerPerPerson)}</span>
          </p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-saffron text-navy transition group-hover:bg-saffron-hover">
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
