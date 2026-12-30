import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import PackageStack from "@/components/PackageStack";
import Reveal from "@/components/Reveal";
import { getSiteData } from "@/lib/content";
import { allTreksPath, toSummary } from "@/lib/trips";

/** Where each region photo floats around the deck (wide screens only). */
const FLOATS = [
  "left-[8%] top-[10%] h-28 w-40 2xl:h-40 2xl:w-56 min-[1800px]:h-52 min-[1800px]:w-72",
  "right-[9%] top-[14%] h-28 w-40 2xl:h-36 2xl:w-52 min-[1800px]:h-48 min-[1800px]:w-72",
  "left-[3%] top-[48%] h-40 w-52 -rotate-12 2xl:h-52 2xl:w-72 min-[1800px]:h-72 min-[1800px]:w-96",
  "right-20 top-[54%] h-36 w-48 rotate-3 2xl:h-48 2xl:w-64 min-[1800px]:h-60 min-[1800px]:w-80",
];

/** Homepage packages: a centred deck of trips with region photos floating around it. */
export default async function Destinations() {
  const { homepage, regions, destinations } = await getSiteData();
  const { popular } = homepage;

  return (
    <section id="destinations" className="overflow-hidden py-20 lg:py-28">
      <div className="container-page relative">
        {regions.slice(0, FLOATS.length).map((region, i) => (
          <a
            key={region.slug}
            href={region.href}
            aria-label={`${region.name} region`}
            className={`group absolute hidden overflow-hidden rounded-[2.5rem] shadow-lg shadow-navy/15 transition duration-500 hover:-translate-y-1 hover:shadow-xl xl:block ${FLOATS[i]}`}
          >
            <Image src={region.images.card} alt="" fill sizes="(min-width: 1800px) 384px, (min-width: 1536px) 288px, 208px" className="object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-navy/55 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              {region.name}
            </span>
          </a>
        ))}

        <Reveal className="relative mx-auto max-w-xl text-center">
          <p className="inline-block rounded-full border border-line bg-white px-5 py-2 text-xs font-medium text-navy sm:text-sm">
            {popular.eyebrow}
          </p>
          <h2 className="mt-5 font-display text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl">{popular.title}</h2>
        </Reveal>

        <div className="relative mx-auto mt-4 max-w-2xl 2xl:max-w-3xl">
          <PackageStack trips={popular.trips.map(toSummary)} />
        </div>

        {destinations[0] && (
          <div className="relative mt-8 text-center">
            <a href={allTreksPath(destinations[0].slug)} className="group inline-flex items-center rounded-full">
              <span className="rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition group-hover:bg-navy-700">
                View all treks
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-navy text-navy transition group-hover:bg-navy group-hover:text-white">
                <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
              </span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
