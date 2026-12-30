import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { getSiteData } from "@/lib/content";
import { EnquiryButton } from "@/components/enquiry/EnquiryProvider";

export default async function CTA() {
  const { cta } = (await getSiteData()).homepage;

  return (
    <section id="contact" className="relative overflow-hidden py-28 lg:py-40">
      {/* Photo sits on the right; gradients dissolve it into white on the left, top and bottom */}
      <div className="absolute inset-y-0 right-0 w-full lg:w-2/3">
        <Image
          src="/images/cta-misty-range.jpg"
          alt="Snowy Himalayan range under drifting cloud"
          fill
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover object-center"
        />
      </div>
      <div className="absolute inset-0 bg-snow/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-snow lg:from-35% lg:via-snow/70 lg:to-transparent" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-snow to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-snow to-transparent" />

      <div className="container-page relative">
        <Reveal className="max-w-xl">
          <SectionHeading eyebrow={cta.eyebrow} title={cta.title} />
          <p className="mt-6 text-lg leading-relaxed text-slate">{cta.text}</p>
          <EnquiryButton className="btn-primary mt-8">
            {cta.button}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </EnquiryButton>
        </Reveal>
      </div>
    </section>
  );
}
