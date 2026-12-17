import type { Metadata } from "next";
import { CaseCard } from "@/components/sections/CaseCard";
import { ContactCta } from "@/components/sections/ContactCta";
import { PageIntro, pageIntroTop } from "@/components/layout/PageIntro";
import { Container } from "@/components/ui/Container";
import { Stagger, StaggerItem } from "@/components/ui/Stagger";
import { caseStudies, casesIntro, toCaseCard } from "@/lib/content/cases";

export const metadata: Metadata = {
  title: "Cases",
  description:
    "Het werk dat we maakten voor merken, bedrijven en organisaties, met per opdracht de vraag, de aanpak en het resultaat.",
  alternates: { canonical: "/cases" },
};

export default function CasesPage() {
  return (
    <>
      <Container as="section" id="top" className={`pb-[clamp(2rem,5vh,3.5rem)] ${pageIntroTop}`}>
        <PageIntro eyebrow={casesIntro.eyebrow} lines={["Onze", "Cases"]} intro={casesIntro.description} />
      </Container>

      <Container as="section" aria-label="Alle cases" className="pb-section">
        <Stagger className="grid gap-[1.375rem] stack:grid-cols-3">
          {caseStudies.map((study) => (
            <StaggerItem key={study.slug}>
              <CaseCard item={toCaseCard(study)} />
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      <ContactCta />
    </>
  );
}
