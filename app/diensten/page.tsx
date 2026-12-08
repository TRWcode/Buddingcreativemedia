import type { Metadata } from "next";
import { ContactCta } from "@/components/sections/ContactCta";
import { ServiceShowroom } from "@/components/sections/ServiceShowroom";
import { servicesPage } from "@/lib/content/services";
import { dienstenHref } from "@/lib/content/site";

export const metadata: Metadata = {
  title: servicesPage.metaTitle,
  description: servicesPage.metaDescription,
  alternates: { canonical: dienstenHref },
};

/**
 * Het hele aanbod op één scherm, dan het contactblok. Zie `ServiceShowroom`
 * voor waarom de pagina niet langer is.
 */
export default function DienstenPage() {
  return (
    <>
      <ServiceShowroom />

      <ContactCta />
    </>
  );
}
