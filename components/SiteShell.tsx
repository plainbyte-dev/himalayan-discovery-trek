import Affiliations from "@/components/Affiliations";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import SiteNavbar from "@/components/SiteNavbar";

/** Header + footer around an inner page, ending with the shared CTA band and affiliations. */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNavbar />
      <main>
        {children}
        <CTA />
        <Affiliations />
      </main>
      <Footer />
    </>
  );
}
