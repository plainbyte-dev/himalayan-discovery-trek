import Affiliations from "@/components/Affiliations";
import CTA from "@/components/CTA";
import Destinations from "@/components/Destinations";
import FeaturedTrek from "@/components/FeaturedTrek";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import JourneyStory from "@/components/JourneyStory";
import SiteNavbar from "@/components/SiteNavbar";
// Blog section hidden for now; uncomment here and in the JSX below to restore it
// import Stories from "@/components/Stories";
import TreksShowcase from "@/components/TreksShowcase";
import TripadvisorReviews from "@/components/TripadvisorReviews";
import { getSiteData } from "@/lib/content";
import { featuredTrek, homepageShowcase } from "@/lib/showcase";

export default async function HomePage() {
  const { homepage } = await getSiteData();

  return (
    <>
      {/* Navbar is absolutely positioned over the hero */}
      <SiteNavbar />
      <main>
        <Hero />
        <Destinations />
        <JourneyStory />
        {homepage.featured.regions.length > 0 && (
          <TreksShowcase id="treks" eyebrow={homepage.featured.eyebrow} items={homepageShowcase(homepage.featured.regions)} />
        )}
        {homepage.featuredTrip && <FeaturedTrek {...featuredTrek(homepage.featuredTrip)} />}
        {/* Blog section hidden for now */}
        {/* <Stories /> */}
        <TripadvisorReviews />
        <CTA />
        <Affiliations />
      </main>
      <Footer />
    </>
  );
}
