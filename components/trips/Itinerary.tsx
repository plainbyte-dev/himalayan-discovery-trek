import Image from "next/image";
import { ChevronDown, Clock, Mountain } from "lucide-react";
import type { ItineraryDay } from "@/lib/trips";

/** Day-by-day timeline. Every day starts open and can be folded away (native <details>, no JavaScript needed). */
export default function Itinerary({ days }: { days: ItineraryDay[] }) {
  return (
    <ol>
      {days.map((day, i) => (
        // Index key: source data can repeat day numbers
        <li key={i} className="relative pb-8 pl-9 last:pb-0 sm:pl-12">
          {/* Line to the next day */}
          {i < days.length - 1 && (
            <span className="absolute -bottom-2 left-[9px] top-2 w-px bg-glacier-300" aria-hidden="true" />
          )}
          <span
            className="absolute left-0 top-1.5 h-[19px] w-[19px] rounded-full border-[5px] border-saffron bg-white ring-4 ring-snow"
            aria-hidden="true"
          />

          <details open className="group border-b border-line pb-8">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded [&::-webkit-details-marker]:hidden">
              <div>
                <span className="inline-block rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-navy">
                  Day {day.day}
                </span>
                <h3 className="mt-3 text-xl font-semibold leading-snug text-navy">{day.title}</h3>
              </div>
              <ChevronDown
                className="mt-1 h-5 w-5 shrink-0 text-navy transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <p className="mt-2 leading-relaxed text-slate">{day.description}</p>

            {(day.altitude || day.duration) && (
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-navy">
                {day.altitude && (
                  <li className="flex items-center gap-1.5">
                    <Mountain className="h-4 w-4 text-saffron-text" aria-hidden="true" />
                    <span className="sr-only">Altitude: </span>
                    {day.altitude}
                  </li>
                )}
                {day.duration && (
                  <li className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-saffron-text" aria-hidden="true" />
                    <span className="sr-only">Duration: </span>
                    {day.duration}
                  </li>
                )}
              </ul>
            )}

            {day.photos.length > 0 && (
              <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
                {day.photos.map((photo) => (
                  <li key={photo.src} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, 65vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            )}
          </details>
        </li>
      ))}
    </ol>
  );
}
