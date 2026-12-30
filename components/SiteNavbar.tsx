import Navbar from "@/components/Navbar";
import { buildNavLinks, buildSocialLinks } from "@/data/site";
import { getSiteData } from "@/lib/content";

/** Server wrapper: feeds the client Navbar its menu and social links from the CMS. */
export default async function SiteNavbar() {
  const { destinations, company } = await getSiteData();
  return <Navbar navLinks={buildNavLinks(destinations)} socialLinks={buildSocialLinks(company)} />;
}
