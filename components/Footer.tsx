import Image from "next/image";
import Logo from "@/components/Logo";
import Reveal from "@/components/Reveal";
import { SocialIcon } from "@/components/SocialIcons";
import { contactDetails } from "@/data/contact";
import { buildSocialLinks, tripadvisorHref } from "@/data/site";
import { getSiteData } from "@/lib/content";
import { TripadvisorLogo } from "@/components/TripadvisorReviews";

export default async function Footer() {
  const { company } = await getSiteData();
  // Social profiles shown in the footer's "Follow Us" column
  const footerSocials = buildSocialLinks(company).filter(({ name }) => name !== "YouTube");
  const contacts = contactDetails(company);

  return (
    <footer className="relative overflow-hidden">
      {/* Continues the affiliations band, then reaches the sky colour well before the illustration starts, so they blend seamlessly */}
      <div className="bg-gradient-to-b from-glacier to-[#D6E4ED] to-60% pb-px">
        <Reveal className="container-page relative z-10 grid gap-12 pt-16 text-center lg:grid-cols-[1fr_1.4fr_1fr] lg:items-start lg:text-left">
          {/* Left: logo */}
          <div className="flex justify-center lg:justify-start lg:pt-8">
            <Logo className="h-28 w-auto" />
          </div>

          {/* Centre: tagline */}
          <div className="text-center font-script lg:pt-24">
            <p className="text-2xl uppercase tracking-wide text-saffron-text sm:text-3xl">Himalayan Discovery Trek</p>
            <p className="mt-1 text-4xl text-navy sm:text-5xl">Beyond the Trails,</p>
            <p className="mt-3 text-xl text-saffron-text sm:text-2xl">Into the Extraordinary.</p>
            <p className="mt-1 text-2xl text-navy sm:text-3xl">Discover your next adventure in the Himalayas.</p>
          </div>
  
          {/* Right: Tripadvisor + follow + contact */}
          <div className="flex flex-col items-center lg:items-end">
            <div className="flex flex-col items-center">
              <p className="text-sm font-medium text-ink">Recommended On</p>
              {/* Logo only, straight on the footer background (no card). The rating isn't shown here:
                  Tripadvisor only allows its rating bubbles on a white background. */}
              <a
                href={tripadvisorHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Himalayan Discovery Trek on Tripadvisor"
                className="mt-3 inline-block rounded transition hover:-translate-y-0.5"
              >
                <TripadvisorLogo className="h-8 w-auto" />
              </a>
            </div>
  
            <div className="mt-8 grid grid-cols-[auto_auto] gap-x-10 text-left">
              <div>
                <p className="text-sm font-medium text-ink">Follow Us</p>
                <ul className="mt-3 space-y-3">
                  {footerSocials.map(({ name, href }) => (
                    <li key={name}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Himalayan Discovery Trek on ${name}`}
                        className="flex h-6 w-6 items-center justify-center rounded text-ink transition-colors hover:text-navy"
                      >
                        <SocialIcon name={name} className="h-5 w-5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium text-ink">Get in Touch</p>
                <ul className="mt-3 space-y-3 text-xs text-ink">
                  {contacts.map(({ label, href }, i) => (
                    <li key={i} className="flex h-6 items-center">
                      {href ? (
                        <a href={href} className="rounded hover:text-navy">
                          {label}
                        </a>
                      ) : (
                        label
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Mountain illustration; overlaps the content above on large screens */}
      <div className="relative -mt-8 lg:-mt-[10vw]">
        <Image
          src="/images/footer-mountains-glacier.jpg"
          alt=""
          aria-hidden="true"
          width={2400}
          height={775}
          sizes="100vw"
          className="h-48 w-full object-cover object-bottom sm:h-auto"
        />
        {/* Blend the illustration's sky into the footer background */}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#D6E4ED] to-transparent" />
        <p className="absolute inset-x-0 bottom-3 text-center text-xs text-navy">
          © {new Date().getFullYear()} Himalayan Discovery Trek. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
