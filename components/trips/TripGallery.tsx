import Image from "next/image";
import type { GalleryPhoto } from "@/lib/trips";

/** Photo mosaic at the top of a trip page: main photo in the middle, up to two photos stacked on each side. */
export default function TripGallery({ hero, photos }: { hero: GalleryPhoto; photos: GalleryPhoto[] }) {
  const shown = photos.slice(0, 4);
  // Left fills first, so 1 photo sits left, 2 go either side, 3 are split 2 + 1
  const left = shown.filter((_, i) => i % 2 === 0);
  const right = shown.filter((_, i) => i % 2 === 1);

  const side = (items: GalleryPhoto[]) =>
    items.length > 0 && (
      // On phones both columns dissolve into one row of thumbnails under the main photo
      <div className="contents md:flex md:w-1/4 md:flex-col md:gap-2">
        {items.map((photo) => (
          <div key={photo.src} className="relative order-2 h-20 min-w-0 flex-1 overflow-hidden rounded-xl sm:h-28 md:order-none md:h-auto md:rounded-2xl">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              // Wider than the tile: landscape photos are scaled up to fill its height, most of all when one fills the column
              sizes={items.length === 1 ? "(min-width: 768px) 75vw, 50vw" : "(min-width: 768px) 40vw, 50vw"}
              className="object-cover"
            />
          </div>
        ))}
      </div>
    );

  return (
    <section id="top" aria-label="Photos" className="relative p-2">
      <div className="flex flex-wrap gap-2 md:h-[70vh] md:min-h-[480px] md:flex-nowrap">
        {side(left)}
        <div className="relative order-1 h-[52vh] min-h-[340px] w-full overflow-hidden rounded-2xl md:order-none md:h-auto md:w-auto md:flex-1">
          <Image src={hero.src} alt={hero.alt} fill priority sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
        </div>
        {side(right)}
      </div>
      {/* Keeps the white navbar links readable over bright skies */}
      <div className="pointer-events-none absolute inset-x-2 top-2 h-36 rounded-t-2xl bg-gradient-to-b from-navy/75 to-transparent" />
    </section>
  );
}
