"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MaskedLines } from "@/components/ui/MaskedLines";
import { Reveal } from "@/components/ui/Reveal";
import { CameraIcon, VideoIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { fadeIn } from "@/lib/motion";
import { serviceItemId, services, servicesPage } from "@/lib/content/services";
import type { Service, ServiceItem } from "@/lib/content/services";
import { contactHref } from "@/lib/content/site";

const icons = {
  camera: CameraIcon,
  video: VideoIcon,
} as const;

interface Entry {
  readonly id: string;
  readonly item: ServiceItem;
  readonly service: Service;
}

/** Alle diensten platgeslagen. Statisch, dus buiten het component. */
const entries: readonly Entry[] = services.flatMap((service) =>
  service.items.map((item) => ({ id: serviceItemId(item.name), item, service })),
);

/**
 * De hele dienstenpagina in één scherm: links de kop en het menu, rechts één
 * groot beeld met de uitleg van de dienst die je kiest. Als een etalage: je
 * wijst iets aan en het staat in de vitrine.
 *
 * Hiervoor bestond de pagina uit een kop met een mozaïek van vier foto's, een
 * tweede kop met een index van alle negen diensten, en daaronder per discipline
 * een fotobanner met nog eens alle negen. Elke dienst stond er drie keer, en de
 * foto's in de mozaïek waren dezelfde als die verderop. Nu staat elke tekst en
 * elk beeld één keer op de pagina.
 *
 * Foto en video zijn tabs en geen twee lijsten onder elkaar. Zo zie je vier of
 * vijf regels in plaats van negen, en de keuze die je eerst maakt ("ik zoek
 * iets met video") is dezelfde als de eerste keuze in het menu.
 *
 * Kiezen gaat met een klik, niet met hover: de vitrine draagt de uitleg, en die
 * hoort niet weg te springen terwijl je met de muis naar die tekst beweegt.
 *
 * Onder de nav-breedte is er geen ruimte voor een vitrine ernaast. Daar klapt
 * de gekozen dienst open onder zijn naam. Die uitleg staat voor elke dienst in
 * de HTML (dicht met `hidden`), zodat alle tekst ook zonder JavaScript en voor
 * zoekmachines op de pagina staat.
 */
export function ServiceShowroom() {
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");
  const active = entries.find((entry) => entry.id === activeId) ?? entries[0];
  const activeService = active?.service ?? services[0];
  const [first, second] = servicesPage.heading;

  // Een gedeelde link naar één dienst (`/diensten#aftermovie`) opent meteen de
  // goede tab en de goede dienst.
  useEffect(() => {
    const pick = () => {
      const id = window.location.hash.slice(1);
      if (entries.some((entry) => entry.id === id)) setActiveId(id);
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  const selectService = (service: Service) => {
    const firstItem = service.items[0];
    if (firstItem && service.id !== activeService?.id) setActiveId(serviceItemId(firstItem.name));
  };

  return (
    <section id="top" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_20%,rgb(227_6_19/0.16),transparent_62%)]"
      />

      <Container className="relative pb-section pt-[clamp(7rem,15vh,9rem)]">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-[clamp(2.5rem,5vw,4.5rem)] nav:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
          <div>
            <Reveal trigger="mount" variants={fadeIn} className="mb-6">
              <Eyebrow>{servicesPage.eyebrow}</Eyebrow>
            </Reveal>

            <h1 className="font-display text-[clamp(2.75rem,6.5vw,4.5rem)] font-bold uppercase leading-[0.92] tracking-headline">
              <MaskedLines
                lines={[{ text: first ?? "" }, { text: second ?? "", accent: true }]}
                delay={0.15}
              />
            </h1>

            <Reveal
              as="p"
              trigger="mount"
              variants={fadeIn}
              delay={0.6}
              className="mt-6 max-w-[32rem] text-[1.05rem] leading-[1.65] text-muted"
            >
              {servicesPage.intro}
            </Reveal>

            <Reveal trigger="mount" variants={fadeIn} delay={0.75} className="mt-8">
              {/* Twee tabs als één pil, zodat je ziet dat het een keuze tussen
                  twee is en niet twee losse knoppen. */}
              <div
                role="tablist"
                aria-label="Discipline"
                className="flex w-full rounded-pill border border-hairline-strong p-1 stack:inline-flex stack:w-auto"
              >
                {services.map((service) => {
                  const Icon = icons[service.icon];
                  const selected = service.id === activeService?.id;

                  return (
                    <button
                      key={service.id}
                      id={`tab-${service.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`paneel-${service.id}`}
                      onClick={() => selectService(service)}
                      className={cn(
                        "inline-flex flex-1 items-center justify-center gap-2 rounded-pill px-3 py-2.5 font-display text-[0.78rem] font-semibold uppercase tracking-[0.1em] min-[380px]:tracking-label transition-colors duration-base ease-interact stack:flex-none stack:gap-2.5 stack:px-5 stack:text-[0.9rem]",
                        selected ? "bg-brand text-white" : "text-muted hover:text-bone",
                      )}
                    >
                      {/* Onder 380px valt het icoon weg: anders past "Videografie" niet
                          meer in de helft van een telefoon van 320px. */}
                      <Icon className="hidden size-[1.05rem] shrink-0 min-[380px]:block" />
                      {service.title}
                    </button>
                  );
                })}
              </div>

              {services.map((service) => (
                <div
                  key={service.id}
                  id={`paneel-${service.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${service.id}`}
                  hidden={service.id !== activeService?.id}
                  className="mt-6"
                >
                  <p className="max-w-[34rem] text-[0.95rem] leading-[1.6] text-muted">
                    {service.lead}
                  </p>

                  <ul className="mt-5 border-b border-hairline">
                    {service.items.map((item) => {
                      const id = serviceItemId(item.name);
                      const isActive = id === active?.id;

                      return (
                        <li key={item.name} id={id} className="scroll-mt-30">
                          <button
                            type="button"
                            aria-expanded={isActive}
                            aria-controls={`${id}-uitleg`}
                            onClick={() => setActiveId(id)}
                            className="group relative flex w-full items-baseline gap-4 border-t border-hairline py-3.5 text-left"
                          >
                            {/* Rode streep langs de gekozen regel: dezelfde
                                markering als in de vitrine ernaast, zodat je
                                ziet welke regel bij het beeld hoort. */}
                            <span
                              aria-hidden
                              className={cn(
                                "absolute -left-[clamp(0.75rem,1.5vw,1.25rem)] top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-brand transition-opacity duration-base",
                                isActive ? "opacity-100" : "opacity-0",
                              )}
                            />

                            {/* Naam en samenvatting naast elkaar waar er ruimte is. Tussen de
                                nav-breedte en xl deelt de lijst het scherm met
                                de vitrine, en dan past de samenvatting er niet
                                meer naast: daar staan ze onder elkaar. */}
                            <span className="flex min-w-0 flex-1 flex-col gap-1 stack:flex-row stack:items-baseline stack:gap-4 nav:flex-col nav:items-start nav:gap-1 xl:flex-row xl:items-baseline xl:gap-4">
                              <span
                                className={cn(
                                  "font-display text-[clamp(1.15rem,1.7vw,1.4rem)] font-semibold uppercase tracking-title transition-colors duration-fast stack:w-[16.5rem] stack:shrink-0 nav:w-auto xl:w-[16.5rem]",
                                  isActive ? "text-brand" : "group-hover:text-brand",
                                )}
                              >
                                {item.name}
                              </span>
                              <span className="min-w-0 text-[0.92rem] leading-[1.5] text-muted">
                                {item.summary}
                              </span>
                            </span>

                            {/* Naar rechts: de uitleg staat in de vitrine. Op
                                een telefoon draait hij omlaag, want daar klapt
                                de uitleg onder de regel open. */}
                            <span
                              aria-hidden
                              className={cn(
                                "shrink-0 leading-none transition-[color,transform] duration-base ease-interact",
                                isActive
                                  ? "rotate-90 text-brand nav:rotate-0"
                                  : "text-muted group-hover:text-brand",
                              )}
                            >
                              &rarr;
                            </span>
                          </button>

                          <div id={`${id}-uitleg`} hidden={!isActive} className="pb-7 nav:hidden">
                            <div className="mb-5 overflow-hidden rounded-media border border-hairline bg-surface">
                              <Image
                                src={item.thumb.src}
                                alt={item.thumb.alt}
                                width={item.thumb.width}
                                height={item.thumb.height}
                                sizes="100vw"
                                className="aspect-[3/2] w-full object-cover stack:aspect-[16/9]"
                              />
                            </div>
                            <ServiceText item={item} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <Link
                    href={service.link.href}
                    className="mt-5 inline-block text-[0.88rem] font-medium text-muted underline-offset-4 transition-colors duration-fast hover:text-brand hover:underline"
                  >
                    {service.link.label} &rarr;
                  </Link>
                </div>
              ))}
            </Reveal>
          </div>

          {/* De vitrine. Op een telefoon staat hij uit (`hidden`) en neemt de
              uitklaptekst in de lijst het over; daarboven is het andersom. Zo
              leest een schermlezer de uitleg nooit twee keer. */}
          <Reveal
            trigger="mount"
            variants={fadeIn}
            delay={0.35}
            className="hidden nav:sticky nav:top-28 nav:block"
          >
            <div aria-live="polite" className="relative aspect-[4/5] overflow-hidden rounded-card border border-hairline bg-surface">
              {active ? (
                /* De key wisselt mee, zodat het beeld bij elke keuze opnieuw
                   infadet in plaats van hard te verspringen. */
                <div key={active.id} className="absolute inset-0 animate-fade-in">
                  <Image
                    src={active.item.thumb.src}
                    alt={active.item.thumb.alt}
                    fill
                    priority
                    sizes="(max-width: 80rem) 48vw, 34rem"
                    className="object-cover"
                  />

                  {/* Een verloop dat hoog genoeg begint voor drie regels
                      uitleg, de pillen en de knop: witte tekst op een lichte
                      hoek van de foto is anders niet te lezen. */}
                  <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/85 via-45% to-transparent to-75%" />

                  <div className="absolute inset-x-0 bottom-0 p-[clamp(1.5rem,2.8vw,2.25rem)]">
                    <span className="text-[0.7rem] font-medium uppercase tracking-label text-brand">
                      {active.service.title}
                    </span>
                    <p className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold uppercase leading-[0.95] tracking-headline">
                      {active.item.name}
                    </p>
                    <div className="mt-4">
                      <ServiceText item={active.item} />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/** Uitleg, voorbeelden en de knop. In de vitrine en in de lijst hetzelfde. */
function ServiceText({ item }: { item: ServiceItem }) {
  return (
    <>
      <p className="max-w-[34rem] text-[0.98rem] leading-[1.65] text-bone/90">{item.body}</p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {item.examples.map((example) => (
          <li
            key={example}
            className="rounded-pill border border-hairline-strong bg-ink/40 px-3.5 py-1.5 text-[0.8rem] text-bone/90"
          >
            {example}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <Button href={contactHref} variant="primary" size="sm">
          Bespreek je opdracht
        </Button>
      </div>
    </>
  );
}
