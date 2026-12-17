import type { Metadata } from "next";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageIntro, pageIntroTop } from "@/components/layout/PageIntro";
import { Container } from "@/components/ui/Container";
import { contactPage } from "@/lib/content/contact";
import { contactHref } from "@/lib/content/site";

export const metadata: Metadata = {
  title: contactPage.metaTitle,
  description: contactPage.metaDescription,
  alternates: { canonical: contactHref },
};

export default function ContactPage() {
  return (
    // Geen afsluitend CTA-blok onderaan deze pagina. Dat blok stuurt bezoekers
    // hierheen; wie hier al is, hoort geen knop te zien die hem naar dezelfde
    // pagina terugbrengt.
    <Container id="top" className={`pb-section ${pageIntroTop}`}>
      <div className="mb-[clamp(2.5rem,6vh,4rem)]">
        <PageIntro eyebrow={contactPage.eyebrow} lines={contactPage.heading} intro={contactPage.intro} />
      </div>

      <div className="grid gap-x-16 gap-y-section-sm nav:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="formulier" className="min-w-0">
          <h2
            id="formulier"
            className="mb-3 font-display text-[1.75rem] font-bold uppercase leading-[1.1] tracking-title"
          >
            {contactPage.formHeading}
          </h2>
          <p className="mb-8 leading-[1.7] text-muted">{contactPage.formIntro}</p>
          <ContactForm />
        </section>

        <aside className="min-w-0 space-y-section-sm">
          <section aria-labelledby="direct">
            <h2
              id="direct"
              className="mb-3 font-display text-[1.75rem] font-bold uppercase leading-[1.1] tracking-title"
            >
              {contactPage.directHeading}
            </h2>
            <p className="mb-6 leading-[1.7] text-muted">{contactPage.directIntro}</p>
            <ContactDetails />
          </section>

          <section aria-labelledby="vervolg">
            <h2
              id="vervolg"
              className="mb-6 font-display text-[1.75rem] font-bold uppercase leading-[1.1] tracking-title"
            >
              {contactPage.responseHeading}
            </h2>
            <ol className="space-y-4">
              {contactPage.responseSteps.map((step, index) => (
                <li key={step} className="flex gap-4 leading-[1.6] text-muted">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-mark border border-brand/30 bg-brand/12 text-[0.82rem] font-bold text-brand">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </Container>
  );
}
