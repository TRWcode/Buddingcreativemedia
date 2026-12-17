import type { Metadata } from "next";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";
import { ContactCta } from "@/components/sections/ContactCta";
import { PageIntro, pageIntroTop } from "@/components/layout/PageIntro";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Een dwarsdoorsnede van ons werk: bedrijfsreportages, events, portretten, concepten, dronebeeld en campagnes.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <Container as="section" id="top" className={`pb-[clamp(2rem,5vh,3.5rem)] ${pageIntroTop}`}>
        <PageIntro
          eyebrow="Ons werk"
          lines={["Port", "folio"]}
          // De eerste zin is van de klant, van het oude portfolio.
          intro="Beeld maken is voor ons de kunst van het vertellen. Hier zie je een selectie van ons werk, van bedrijfsreportages en portretten tot concepten en events."
        />
      </Container>

      <Container as="section" aria-label="Portfolio" className="pb-section">
        <PortfolioGrid />
      </Container>

      <ContactCta />
    </>
  );
}
