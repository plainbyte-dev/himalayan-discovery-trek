"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import BookmarkButton from "@/components/BookmarkButton";
import { EnquiryButton } from "@/components/enquiry/EnquiryProvider";
import { SaveBadge } from "@/components/trips/TripCard";
import { formatNumber, formatPrice, tripPath } from "@/lib/format";
import type { TripSummary } from "@/lib/trips";

/** Resting pose per depth: front card, then the two peeking out above it. */
const POSES = [
  { y: 0, rotate: 0, scale: 1 },
  { y: -52, rotate: -2, scale: 0.95 },
  { y: -100, rotate: 2.5, scale: 0.9 },
];
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 500;

type Motion = { direction: 1 | -1; still: boolean };

const variants = {
  // Next: the new card appears at the back. Previous: it flies back in on top.
  enter: ({ direction, still }: Motion) =>
    still
      ? { opacity: 0 }
      : direction === 1
        ? { opacity: 0, y: -120, scale: 0.86, rotate: 0 }
        : { opacity: 0, x: -360, rotate: -12 },
  // Next: the front card is thrown aside. Previous: the rearmost card fades away.
  exit: ({ direction, still }: Motion) =>
    still
      ? { opacity: 0 }
      : direction === 1
        ? { opacity: 0, x: -360, rotate: -12 }
        : { opacity: 0, y: -120, scale: 0.86 },
};

/** Stacked deck of trip packages: one in front, the next two behind it. Swipe or use the arrows to browse. */
export default function PackageStack({ trips }: { trips: TripSummary[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const reduceMotion = useReducedMotion();
  const dragged = useRef(false);

  const count = trips.length;
  if (count === 0) return null;

  const go = (step: 1 | -1) => {
    setDirection(step);
    setIndex((i) => (i + step + count) % count);
  };

  const onDragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) go(1);
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) go(-1);
  };

  const visible = Array.from({ length: Math.min(count, POSES.length) }, (_, depth) => ({
    trip: trips[(index + depth) % count],
    depth,
  }));
  const motionState: Motion = { direction, still: Boolean(reduceMotion) };
  const arrowClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-navy/20 text-navy transition hover:bg-navy hover:text-white";

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Trek packages">
      {/* Top padding is the room the cards behind peek into */}
      <div className="pt-28">
        <div className="relative aspect-[4/5] sm:aspect-[5/4] 2xl:aspect-[4/3]">
          <AnimatePresence initial={false} custom={motionState}>
            {visible.map(({ trip, depth }) => {
              const isFront = depth === 0;
              return (
                <motion.div
                  key={trip.id}
                  custom={motionState}
                  variants={variants}
                  initial="enter"
                  animate={{ opacity: 1, x: 0, ...POSES[depth] }}
                  exit="exit"
                  transition={{ duration: reduceMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                  style={{ zIndex: POSES.length - depth }}
                  className="absolute inset-0 origin-top touch-pan-y"
                  inert={!isFront}
                  drag={isFront && count > 1 ? "x" : false}
                  dragSnapToOrigin
                  dragElastic={0.6}
                  onPointerDownCapture={() => (dragged.current = false)}
                  onDragStart={() => (dragged.current = true)}
                  onDragEnd={onDragEnd}
                  // A swipe that ends over the link or button must not also click it
                  onClickCapture={(e) => {
                    if (!dragged.current || e.detail === 0) return;
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <PackageCard trip={trip} isFront={isFront} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-5">
          <button type="button" onClick={() => go(-1)} aria-label="Previous package" className={arrowClass}>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="min-w-16 text-center text-sm font-medium tabular-nums text-slate" aria-live="polite">
            <span className="sr-only">{trips[index].name}, </span>
            {index + 1} / {count}
          </p>
          <button type="button" onClick={() => go(1)} aria-label="Next package" className={arrowClass}>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function PackageCard({ trip, isFront }: { trip: TripSummary; isFront: boolean }) {
  const { offerPerPerson, regularPerPerson, saving } = trip.price;

  return (
    <article className="group relative isolate h-full select-none overflow-hidden rounded-3xl bg-navy shadow-xl shadow-navy/25">
      <Image
        src={trip.image.card}
        alt={trip.image.alt}
        fill
        sizes="(min-width: 1536px) 768px, (min-width: 768px) 672px, 100vw"
        draggable={false}
        className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/60 to-transparent to-60%" />

      <div className="absolute left-4 top-4 flex items-center gap-2">
        <span className="rounded-full bg-navy/50 px-4 py-1.5 text-sm font-medium text-white ring-1 ring-white/30 backdrop-blur-md">
          {trip.region}
        </span>
        {isFront && <SaveBadge amount={saving} />}
      </div>
      <BookmarkButton label={trip.name} />

      {/* Frosted panel */}
      <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-navy/55 p-4 text-white ring-1 ring-white/20 backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-5">
        <h3 className="text-xl font-semibold leading-tight sm:text-2xl">
          <a href={tripPath(trip)} draggable={false} className="rounded hover:underline">
            {trip.name}
          </a>
        </h3>
        <p className="mt-1 text-sm text-white/85">
          {trip.difficulty} · {formatNumber(trip.maxAltitude.meters)} m
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-3">
          <p className="text-sm text-white/85">
            <span className="text-xl font-bold text-white">{formatPrice(offerPerPerson)}</span>{" "}
            {regularPerPerson > offerPerPerson && (
              <s className="text-white/70">
                <span className="sr-only">regular price </span>
                {formatPrice(regularPerPerson)}
              </s>
            )}{" "}
            / {trip.durationDays} days
          </p>
          <EnquiryButton mode="booking" tripId={trip.id} className="btn-primary px-5 py-2.5 shadow-none">
            Book now
          </EnquiryButton>
        </div>
      </div>
    </article>
  );
}
