import {
  Bed,
  Bus,
  CalendarDays,
  Check,
  CircleCheck,
  Clock,
  FileCheck2,
  Footprints,
  Gauge,
  HeartPulse,
  Mountain,
  Route,
  Users,
  Utensils,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { formatNumber } from "@/lib/format";
import type { Faq, Trip } from "@/lib/trips";

/** Content section: optional eyebrow + display H2. `id` is the anchor the section nav links to. */
export function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-heading` : undefined} className="scroll-mt-20">
      {eyebrow && <p className="eyebrow mb-3 text-saffron-text">{eyebrow}</p>}
      <h2 id={id ? `${id}-heading` : undefined} className="font-display text-4xl leading-none text-navy sm:text-5xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

type Fact = { icon: LucideIcon; label: string; value: string | null };

/** Icon + label + value row directly under the page title. */
export function KeyFacts({ trip }: { trip: Trip }) {
  const facts: Fact[] = [
    { icon: Clock, label: "Duration", value: `${trip.durationDays} days` },
    { icon: CalendarDays, label: "Best season", value: trip.bestSeason.join(", ") },
    { icon: Gauge, label: "Difficulty", value: trip.difficulty },
    { icon: Mountain, label: "Max altitude", value: `${formatNumber(trip.maxAltitude.meters)} m` },
  ];
  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 xl:grid-cols-4">
      {facts
        .filter((f) => f.value)
        .map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-glacier text-navy">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-semibold leading-snug text-navy">{value}</dd>
            </div>
          </div>
        ))}
    </dl>
  );
}

/** Practical details as a two-column list. Null fields are left out. */
export function TripDetails({ trip }: { trip: Trip }) {
  const facts: Fact[] = [
    {
      icon: Mountain,
      label: "Highest point",
      value: `${trip.maxAltitude.location}, ${formatNumber(trip.maxAltitude.meters)} m (${formatNumber(trip.maxAltitude.feet)} ft)`,
    },
    { icon: Users, label: "Group size", value: trip.groupSize },
    { icon: Bed, label: "Accommodation", value: trip.accommodation },
    { icon: Utensils, label: "Meals", value: trip.meals },
    { icon: Bus, label: "Transport", value: trip.transport },
    { icon: Footprints, label: "Daily walking", value: trip.dailyWalking },
    { icon: Route, label: "Distance", value: trip.distance },
    { icon: Wifi, label: "Connectivity", value: trip.connectivity },
  ];
  return (
    <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2">
      {facts
        .filter((f) => f.value)
        .map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex gap-3">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-saffron-text" aria-hidden="true" />
            <div>
              <dt className="text-sm font-semibold text-navy">{label}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-slate">{value}</dd>
            </div>
          </div>
        ))}
    </dl>
  );
}

export function Highlights({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-slate marker:text-saffron">
      {items.map((h) => (
        <li key={h}>{h}</li>
      ))}
    </ul>
  );
}

/** Included items in a soft panel; what isn't covered sits underneath, quieter. */
export function IncludesExcludes({ includes, excludes }: { includes: string[]; excludes: string[] }) {
  return (
    <>
      <ul className="grid gap-x-8 gap-y-4 rounded-3xl bg-glacier p-6 text-navy sm:grid-cols-2 sm:p-8">
        {includes.map((item) => (
          <li key={item} className="flex gap-3">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      {excludes.length > 0 && (
        <div className="mt-6 px-6 sm:px-8">
          <h3 className="font-semibold text-navy">Not included</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 text-slate sm:grid-cols-2">
            {excludes.map((item) => (
              <li key={item} className="flex gap-3">
                <X className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function PermitsAcclimatization({ permits, acclimatization }: { permits: string[]; acclimatization: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="rounded-3xl border border-line bg-white p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-glacier">
          <FileCheck2 className="h-5 w-5 text-saffron-text" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-navy">Permits</h3>
        <ul className="mt-3 space-y-2 text-slate">
          {permits.map((p) => (
            <li key={p} className="flex gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-3xl border border-line bg-white p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-glacier">
          <HeartPulse className="h-5 w-5 text-saffron-text" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-navy">Acclimatization</h3>
        <p className="mt-3 leading-relaxed text-slate">{acclimatization}</p>
      </div>
    </div>
  );
}

/** Accordion on native <details>, so it works without JavaScript. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((faq) => (
        <details key={faq.question} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-semibold text-navy [&::-webkit-details-marker]:hidden">
            {faq.question}
            <span
              className="text-2xl font-normal leading-none text-saffron-text transition-transform duration-200 group-open:rotate-45"
              aria-hidden="true"
            >
              +
            </span>
          </summary>
          <p className="mt-3 pr-10 leading-relaxed text-slate">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
