"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { CameraIcon, VideoIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { serviceItemId, services, servicesIndex } from "@/lib/content/services";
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

/** Alle diensten platgeslagen, in paginavolgorde. Statisch, dus buiten het component. */
const entries: readonly Entry[] = services.flatMap((service) =>
  service.items.map((item) => ({ id: serviceItemId(item.name), item, service })),
);

/**
 * Alle diensten in één blok: links de lijst, rechts de dienst die je kiest.
 *
 * Hiervoor stond elke dienst drie keer op de pagina: als regel in een index,
 * in het beeldpaneel naast die index, en daaronder nog eens met een eigen
 * fotobanner per discipline en een lange regel per dienst. Dat was ruim vier
 * schermen scrollen voor negen namen. Nu staat elke tekst één keer, en past het
 * hele aanbod op een laptop op ongeveer één scherm.
 *
 * Kiezen gaat met een klik en niet met hover. Het paneel draagt nu de uitleg
 * zelf, en wie met de muis naar die tekst beweegt komt langs andere regels; bij
 * hover zou de tekst onder je cursor wegspringen terwijl je hem leest.
 *
 * Onder de nav-breedte is er geen ruimte voor een paneel ernaast. Daar klapt
 * de gekozen dienst open in de lijst zelf. Die uitklapteksten staan voor elke
 * dienst in de HTML (dicht met `hidden`), zodat alle uitleg ook zonder
 * JavaScript en voor zoekmachines op de pagina staat.
 */
export function ServiceExplorer() {
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");
  const active = entries.find((entry) => entry.id === activeId) ?? entries[0];

  // Een gedeelde link naar één dienst (`/diensten#aftermovie`) opent die dienst
  // meteen, in plaats van op de eerste te blijven staan.
  useEffect(() => {
    const pick = () => {
      const id = window.location.hash.slice(1);
      if (entries.some((entry) => entry.id === id)) setActiveId(id);
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  return (
    <Container as="section" aria-labelledby="diensten-overzicht" className="pb-section">
      <div className="mb-[clamp(2rem,5vh,3rem)] flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <Reveal className="mb-5">
            <Eyebrow>{servicesIndex.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal>
            <h2
              id="diensten-overzicht"
              className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold uppercase leading-[0.95] tracking-headline"
            >
              {servicesIndex.title}
            </h2>
          </Reveal>
        </div>

        <Reveal as="p" className="max-w-[26rem] text-[1rem] leading-[1.6] text-muted">
          {servicesIndex.description}
        </Reveal>
      </div>

      <div className="grid items-start gap-[clamp(2rem,4vw,3.5rem)] nav:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
        <div className="flex flex-col gap-[clamp(2rem,4.5vh,3rem)]">
          {services.map((service) => {
            const Icon = icons[service.icon];

            return (
              <div key={service.id} id={service.id}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="inline-flex items-center gap-3 font-display text-[1.05rem] font-semibold uppercase tracking-label">
                    <Icon className="size-[1.15rem] shrink-0 text-brand" />
                    {service.title}
                  </h3>
                  <Link
                    href={service.link.href}
                    className="text-[0.85rem] font-medium text-muted underline-offset-4 transition-colors duration-fast hover:text-brand hover:underline"
                  >
                    {service.link.label} &rarr;
                  </Link>
                </div>

                <p className="mb-4 max-w-[40rem] text-[0.95rem] leading-[1.6] text-muted">
                  {service.lead}
                </p>

                {/* De haarlijn onder de laatste regel zit op de lijst: elke
                    regel is het enige kind van zijn `li`, dus `last:` zou daar
                    overal aanslaan. */}
                <ul className="border-b border-hairline">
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
                          className="group flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-hairline py-4 text-left"
                        >
                          {/* Vaste breedte vanaf de nav-breedte, zodat alle
                              samenvattingen op dezelfde lijn beginnen. */}
                          <span
                            className={cn(
                              "font-display text-[clamp(1.1rem,1.6vw,1.35rem)] font-semibold uppercase tracking-title transition-colors duration-fast group-hover:text-brand nav:w-[15rem]",
                              isActive && "text-brand",
                            )}
                          >
                            {item.name}
                          </span>

                          <span className="order-last w-full min-w-0 text-[0.92rem] leading-[1.5] text-muted nav:order-none nav:w-auto nav:flex-1">
                            {item.summary}
                          </span>

                          {/* Pijl naar rechts op het paneel ernaast; op een
                              telefoon draait hij omlaag, want daar klapt de
                              uitleg onder de regel open. */}
                          <span
                            aria-hidden
                            className={cn(
                              "ml-auto shrink-0 leading-none transition-[color,transform] duration-base ease-interact",
                              isActive
                                ? "rotate-90 text-brand nav:rotate-0"
                                : "text-muted group-hover:text-brand",
                            )}
                          >
                            &rarr;
                          </span>
                        </button>

                        {/* Alleen onder de nav-breedte: daarboven staat dezelfde
                            uitleg in het paneel rechts. */}
                        <div
                          id={`${id}-uitleg`}
                          hidden={!isActive}
                          className="pb-6 nav:hidden"
                        >
                          <ServiceBody entry={{ id, item, service }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Blijft staan terwijl je de lijst ernaast langsgaat. `aria-hidden`
            omdat een schermlezer dezelfde uitleg al in de lijst krijgt. */}
        <div aria-hidden className="hidden nav:block">
          <div className="sticky top-30">
            {active ? (
              <div
                key={active.id}
                className="animate-fade-in overflow-hidden rounded-card border border-hairline bg-surface"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={active.item.thumb.src}
                    alt=""
                    fill
                    sizes="27rem"
                    className="object-cover"
                  />
                </div>
                <div className="p-[clamp(1.5rem,2.5vw,2rem)]">
                  <span className="text-[0.68rem] font-medium uppercase tracking-label text-brand">
                    {active.service.title}
                  </span>
                  <p className="mt-2 font-display text-[1.35rem] font-semibold uppercase tracking-title">
                    {active.item.name}
                  </p>
                  <div className="mt-4">
                    <ServiceBody entry={active} withImage={false} tabbable={false} />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Container>
  );
}

/**
 * De uitleg van één dienst: beeld (alleen in de lijst op een telefoon), tekst,
 * voorbeelden en de knop. Op beide plekken hetzelfde, dus één bron.
 */
function ServiceBody({
  entry,
  withImage = true,
  tabbable = true,
}: {
  entry: Entry;
  withImage?: boolean;
  /** Uit in het paneel: dat is `aria-hidden`, en een knop daarin hoort niet in de tabvolgorde. */
  tabbable?: boolean;
}) {
  const { item } = entry;

  return (
    <>
      {withImage ? (
        <div className="mb-5 overflow-hidden rounded-media border border-hairline bg-surface">
          <Image
            src={item.thumb.src}
            alt={item.thumb.alt}
            width={item.thumb.width}
            height={item.thumb.height}
            sizes="100vw"
            className="aspect-[3/2] w-full object-cover"
          />
        </div>
      ) : null}

      <p className="text-[0.98rem] leading-[1.7] text-bone/85">{item.body}</p>

      <ul className="mt-5 flex flex-wrap gap-2">
        {item.examples.map((example) => (
          <li
            key={example}
            className="rounded-pill border border-hairline-strong px-3.5 py-1.5 text-[0.8rem] text-bone/85"
          >
            {example}
          </li>
        ))}
      </ul>

      <div className="mt-6" inert={!tabbable}>
        <Button href={contactHref} variant="primary" size="sm">
          Bespreek je opdracht
        </Button>
      </div>
    </>
  );
}
