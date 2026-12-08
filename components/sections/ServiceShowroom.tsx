"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MaskedLines } from "@/components/ui/MaskedLines";
import { Reveal } from "@/components/ui/Reveal";
import { CameraIcon, VideoIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { fadeIn } from "@/lib/motion";
import { scrollByImmediate } from "@/lib/scroll";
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

/** De breedte waarop de vitrine naast de lijst komt; gelijk aan `--breakpoint-nav`. */
const NAV_QUERY = "(min-width: 56.25rem)";

/**
 * De hele dienstenpagina in één scherm: links de kop en het menu, rechts een
 * vitrine met het beeld en de uitleg van de dienst die je kiest.
 *
 * Hiervoor stond elke dienst er drie keer: in een index, in een beeldpaneel en
 * nog eens uitgeschreven onder een fotobanner per discipline. Nu staat elke
 * tekst en elk beeld één keer op de pagina, en zijn foto en video twee tabs
 * zodat je vier of vijf regels ziet in plaats van negen.
 *
 * De vitrine is liggend, net als de foto's zelf. In een staand kader moest
 * een liggende foto van 1152 pixels breed tot bijna twee keer zijn hoogte
 * worden opgeblazen, en dat zag je: de beelden waren zacht. Nu staat elke foto
 * heel en op zijn eigen verhouding in beeld, en de tekst eronder op de kaart in
 * plaats van over de foto heen.
 *
 * Alle beelden en teksten liggen in de vitrine op elkaar en wisselen met een
 * overvloeier. Zo verspringt er niets: de kaart is zo hoog als de langste
 * uitleg, en het nieuwe beeld komt al binnen terwijl het oude nog wegzakt.
 *
 * Kiezen gaat met een klik, niet met hover: de vitrine draagt de uitleg, en die
 * hoort niet weg te springen terwijl je met de muis naar die tekst beweegt.
 *
 * Onder de nav-breedte klapt de gekozen dienst open onder zijn naam. Die
 * uitklapteksten staan voor elke dienst in de HTML, zodat alle uitleg ook voor
 * zoekmachines op de pagina staat.
 */
export function ServiceShowroom() {
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");
  const active = entries.find((entry) => entry.id === activeId) ?? entries[0];
  const activeService = active?.service ?? services[0];
  const [first, second] = servicesPage.heading;

  // Op een telefoon klapt bij een nieuwe keuze de vorige dicht. Staat die
  // boven de regel waar je op tikte, dan schuift die regel weg onder je vinger.
  // We onthouden waar hij stond en zetten de pagina na de wissel terug.
  const anchor = useRef<{ id: string; top: number } | null>(null);

  const choose = useCallback((id: string) => {
    const row = document.getElementById(id);
    anchor.current =
      row && !window.matchMedia(NAV_QUERY).matches
        ? { id, top: row.getBoundingClientRect().top }
        : null;
    setActiveId(id);
  }, []);

  useLayoutEffect(() => {
    const saved = anchor.current;
    anchor.current = null;
    if (!saved) return;
    const row = document.getElementById(saved.id);
    if (row) scrollByImmediate(row.getBoundingClientRect().top - saved.top);
  }, [activeId]);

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
              <DisciplineTabs activeId={activeService?.id ?? ""} onSelect={selectService} />

              {services.map((service) => (
                <div
                  key={service.id}
                  id={`paneel-${service.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${service.id}`}
                  hidden={service.id !== activeService?.id}
                  className="mt-6 animate-fade-in"
                >
                  <p className="max-w-[34rem] text-[0.95rem] leading-[1.6] text-muted">
                    {service.lead}
                  </p>

                  <ul className="mt-5 border-b border-hairline">
                    {service.items.map((item) => (
                      <ServiceRow
                        key={item.name}
                        entry={{ id: serviceItemId(item.name), item, service }}
                        isActive={serviceItemId(item.name) === active?.id}
                        onChoose={choose}
                      />
                    ))}
                  </ul>

                  <Link
                    href={service.link.href}
                    className="group mt-5 inline-flex items-center gap-1.5 text-[0.88rem] font-medium text-muted transition-colors duration-fast hover:text-brand"
                  >
                    {service.link.label}
                    <span
                      aria-hidden
                      className="transition-transform duration-base ease-interact group-hover:translate-x-1"
                    >
                      &rarr;
                    </span>
                  </Link>
                </div>
              ))}
            </Reveal>
          </div>

          <Reveal
            trigger="mount"
            variants={fadeIn}
            delay={0.35}
            className="hidden nav:sticky nav:top-28 nav:block"
          >
            <Showcase activeId={active?.id ?? ""} />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/**
 * De keuze tussen foto en video, met een rode pil die naar de gekozen tab
 * schuift in plaats van er hard naartoe te springen.
 *
 * Tot de pil gemeten is (de eerste render, en zonder JavaScript) krijgt de
 * gekozen tab zelf de rode achtergrond. Anders zou de eerste aanblik een
 * schakelaar zonder keuze zijn.
 */
function DisciplineTabs({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (service: Service) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const tab = list.querySelector<HTMLElement>(`#tab-${activeId}`);
      if (tab) setPill({ left: tab.offsetLeft, width: tab.offsetWidth });
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeId]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Discipline"
      className="relative flex w-full rounded-pill border border-hairline-strong p-1 stack:inline-flex stack:w-auto"
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 rounded-pill bg-brand shadow-glow transition-[left,width] duration-slow ease-expo motion-reduce:transition-none",
          pill ? "opacity-100" : "opacity-0",
        )}
        style={pill ? { left: pill.left, width: pill.width } : undefined}
      />

      {services.map((service) => {
        const Icon = icons[service.icon];
        const selected = service.id === activeId;

        return (
          <button
            key={service.id}
            id={`tab-${service.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`paneel-${service.id}`}
            onClick={() => onSelect(service)}
            className={cn(
              "relative inline-flex flex-1 items-center justify-center gap-2 rounded-pill px-3 py-2.5 font-display text-[0.78rem] font-semibold uppercase tracking-[0.1em] transition-colors duration-base ease-interact min-[380px]:tracking-label stack:flex-none stack:gap-2.5 stack:px-5 stack:text-[0.9rem]",
              selected ? "text-white" : "text-muted hover:text-bone",
              selected && !pill && "bg-brand",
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
  );
}

/**
 * Eén dienst in de lijst. Op een telefoon klapt de uitleg eronder open; vanaf
 * de nav-breedte staat die uitleg in de vitrine en is dit alleen de keuze.
 */
function ServiceRow({
  entry,
  isActive,
  onChoose,
}: {
  entry: Entry;
  isActive: boolean;
  onChoose: (id: string) => void;
}) {
  const { id, item } = entry;

  return (
    <li id={id} className="scroll-mt-30">
      <button
        type="button"
        aria-expanded={isActive}
        aria-controls={`${id}-uitleg`}
        onClick={() => onChoose(id)}
        className="group relative flex w-full items-baseline gap-4 border-t border-hairline py-3.5 text-left"
      >
        {/* De streep groeit vanuit het midden open, zodat je ziet welke regel
            bij het beeld in de vitrine hoort. */}
        <span
          aria-hidden
          className={cn(
            "absolute -left-[clamp(0.75rem,1.5vw,1.25rem)] top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-full bg-brand transition-transform duration-slow ease-expo motion-reduce:transition-none",
            isActive ? "scale-y-100" : "scale-y-0",
          )}
        />

        {/* Naam en samenvatting naast elkaar waar er ruimte is. Tussen de
            nav-breedte en xl deelt de lijst het scherm met de vitrine, en past
            de samenvatting er niet naast: daar staan ze onder elkaar. */}
        <span className="flex min-w-0 flex-1 flex-col gap-1 transition-transform duration-base ease-interact group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 stack:flex-row stack:items-baseline stack:gap-4 nav:flex-col nav:items-start nav:gap-1 xl:flex-row xl:items-baseline xl:gap-4">
          <span
            className={cn(
              "font-display text-[clamp(1.15rem,1.7vw,1.4rem)] font-semibold uppercase tracking-title transition-colors duration-base stack:w-[16.5rem] stack:shrink-0 nav:w-auto xl:w-[16.5rem]",
              isActive ? "text-brand" : "text-bone group-hover:text-brand",
            )}
          >
            {item.name}
          </span>
          <span
            className={cn(
              "min-w-0 text-[0.92rem] leading-[1.5] transition-colors duration-base",
              isActive ? "text-bone/80" : "text-muted group-hover:text-bone/80",
            )}
          >
            {item.summary}
          </span>
        </span>

        {/* Naar rechts: de uitleg staat in de vitrine. Op een telefoon draait
            hij omlaag, want daar klapt de uitleg onder de regel open. */}
        <span
          aria-hidden
          className={cn(
            "shrink-0 leading-none transition-[color,transform] duration-base ease-interact motion-reduce:transition-none",
            isActive
              ? "rotate-90 text-brand nav:rotate-0 nav:translate-x-1"
              : "text-muted group-hover:translate-x-1 group-hover:text-brand",
          )}
        >
          &rarr;
        </span>
      </button>

      {/* Openklappen met een animatie op de rijhoogte, van 0fr naar 1fr: dan
          hoeft niemand de hoogte van de inhoud te kennen. Alleen het openen
          beweegt; dichtgaan gebeurt meteen, zodat de pagina-correctie in
          `ServiceShowroom` in één keer klopt. */}
      <div
        id={`${id}-uitleg`}
        aria-hidden={!isActive}
        inert={!isActive}
        className={cn(
          "grid nav:hidden",
          isActive
            ? "grid-rows-[1fr] transition-[grid-template-rows] duration-slow ease-expo motion-reduce:transition-none"
            : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div
            className={cn(
              "pb-7 transition-opacity duration-slow",
              isActive ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="mb-5 overflow-hidden rounded-media border border-hairline bg-surface">
              <Image
                src={item.thumb.src}
                alt={item.thumb.alt}
                width={item.thumb.width}
                height={item.thumb.height}
                sizes="(max-width: 56.25rem) 100vw, 1px"
                quality={85}
                className="aspect-[3/2] w-full object-cover stack:aspect-[16/9]"
              />
            </div>
            <ServiceText item={item} />
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * De vitrine: alle beelden en teksten op elkaar, met alleen de gekozen dienst
 * zichtbaar. Wisselen is een overvloeier, en de kaart houdt de hoogte van de
 * langste uitleg zodat er niets onder je cursor verspringt.
 */
function Showcase({ activeId }: { activeId: string }) {
  return (
    <div className="group overflow-hidden rounded-card border border-hairline bg-surface shadow-[0_2rem_5rem_-2rem_rgb(0_0_0/0.6)]">
      {/* 16:10 en niet 3:2: een fractie minder hoog, zodat de knop onderaan de
          kaart op een laptop van 800px hoog nog in beeld valt. De foto's zijn
          3:2 en verliezen zo alleen een smal randje boven en onder. */}
      <div className="relative aspect-[16/10] overflow-hidden">
        {entries.map((entry, index) => {
          const isActive = entry.id === activeId;

          return (
            <Image
              key={entry.id}
              src={entry.item.thumb.src}
              alt={isActive ? entry.item.thumb.alt : ""}
              aria-hidden={!isActive}
              fill
              priority={index === 0}
              quality={85}
              sizes="(max-width: 56.25rem) 1px, (max-width: 80rem) 46vw, 34rem"
              className={cn(
                "object-cover transition-[opacity,transform] duration-zoom ease-out-soft motion-reduce:transition-none",
                isActive
                  ? "scale-100 opacity-100 group-hover:scale-[1.03]"
                  : "scale-[1.04] opacity-0",
              )}
            />
          );
        })}

        {/* Een zacht verloop aan de onderrand, zodat het beeld overgaat in
            de kaart in plaats van er met een harde lijn op te staan. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-surface/70 to-transparent"
        />
      </div>

      <div className="grid px-[clamp(1.5rem,2.6vw,2.25rem)] py-[clamp(1.25rem,2.2vw,1.75rem)]">
        {entries.map((entry) => {
          const isActive = entry.id === activeId;

          return (
            <div
              key={entry.id}
              aria-hidden={!isActive}
              inert={!isActive}
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,transform] duration-slow ease-out-soft motion-reduce:transition-none",
                isActive
                  ? "translate-y-0 opacity-100 delay-100"
                  : "pointer-events-none translate-y-2 opacity-0",
              )}
            >
              <span className="inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-label text-muted">
                <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                {entry.service.title}
              </span>
              <p className="mt-2.5 font-display text-[clamp(1.5rem,2.4vw,2rem)] font-bold uppercase leading-[0.95] tracking-headline">
                {entry.item.name}
              </p>
              <div className="mt-4">
                <ServiceText item={entry.item} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Uitleg, voorbeelden en de knop. In de vitrine en in de lijst hetzelfde. */
function ServiceText({ item }: { item: ServiceItem }) {
  return (
    <>
      <p className="max-w-[34rem] text-[0.98rem] leading-[1.65] text-bone/85">{item.body}</p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {item.examples.map((example) => (
          <li
            key={example}
            className="rounded-pill border border-hairline-strong px-3.5 py-1.5 text-[0.8rem] text-bone/85"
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
