import type { Metadata } from "next";
import { ContactCta } from "@/components/sections/ContactCta";
import { ServiceExplorer } from "@/components/sections/ServiceExplorer";
import { ServicesHero } from "@/components/sections/ServicesHero";
import { servicesPage } from "@/lib/content/services";
import { dienstenHref } from "@/lib/content/site";

export const metadata: Metadata = {
  title: servicesPage.metaTitle,
  description: servicesPage.metaDescription,
  alternates: { canonical: dienstenHref },
};

/**
 * Kop met beeld, dan het hele aanbod in één blok, dan het contactblok. Elke
 * tekst staat één keer op de pagina; zie `ServiceExplorer` voor waarom.
 */
export default function DienstenPage() {
  return (
    <>
      <ServicesHero />
      <ServiceExplorer />

      <ContactCta />
    </>
  );
}
