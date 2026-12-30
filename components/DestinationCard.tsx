import { Clock, Footprints, Mountain } from "lucide-react";
import ImageCard from "@/components/ImageCard";
import { formatNumber, tripPath, type Trip } from "@/lib/trips";

/** Homepage "Journey Worth Taking" card: photo, name, overview and key facts for one trip. */
export default function DestinationCard({ trip }: { trip: Trip }) {
  return (
    <ImageCard
      title={trip.name}
      description={trip.overview}
      image={trip.images.card}
      alt={trip.images.alt}
      href={tripPath(trip)}
      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
      meta={[
        { icon: Clock, label: `${trip.durationDays} days` },
        { icon: Footprints, label: trip.difficulty },
        { icon: Mountain, label: `${formatNumber(trip.maxAltitude.meters)} m` },
      ]}
    />
  );
}
