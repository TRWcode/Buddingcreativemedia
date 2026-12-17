import type { CtaLink, ImageAsset, NavLink } from "./types";

/**
 * Het telefoonnummer in internationale notatie, of `null` zolang het niet
 * bekend is. Op `null` verdwijnen telefoon en WhatsApp overal uit beeld — een
 * half ingevuld nummer is erger dan geen nummer: dat is een klikbare link die
 * nergens uitkomt, en de bezoeker merkt dat pas nadat hij belt.
 */
// Het nummer dat de klant zelf op buddingcreativemedia.nl publiceert. In
// internationale notatie, want de WhatsApp-link hieronder heeft de landcode nodig.
const phone: string | null = "+31 6 24200231";

interface Site {
  readonly name: string;
  readonly tagline: string;
  readonly description: string;
  readonly location: string;
  readonly email: string;
  /** Zie hierboven: `null` betekent "nog geen nummer", niet "geen nummer". */
  readonly phone: string | null;
  readonly url: string;
}

// Expliciet getypt in plaats van `as const`: anders versmalt `phone` tot het
// letterlijke type `null` en denkt TypeScript overal dat er nooit een nummer
// kan zijn, ook nadat je er een hebt ingevuld.
export const site: Site = {
  name: "Budding Creative Media",
  tagline: "Fotografie & Video · Almere",
  description:
    "Fotografie en video voor merken, bedrijven en events. Gevestigd in Almere, werkzaam door het hele land.",
  location: "Almere · Nederland",
  email: "info@buddingcreativemedia.nl",
  phone,
  /** Vervang door het productie-domein zodra dat live staat. */
  url: "https://www.buddingcreativemedia.nl",
};

/**
 * De uitgaande contact-links, afgeleid van het nummer hierboven. `null` zodra
 * er geen nummer is, zodat elke plek die ze rendert dezelfde afweging maakt.
 */
export const phoneHref = site.phone ? `tel:${site.phone.replace(/\s/g, "")}` : null;
export const whatsappHref = site.phone
  ? `https://wa.me/${site.phone.replace(/\D/g, "")}`
  : null;
export const mailHref = `mailto:${site.email}`;

/**
 * Het merklogo, wit-variant met transparante achtergrond — de enige die op de
 * donkere ondergrond werkt. De marges zijn er in het bestand al af, dus de
 * afmetingen hieronder zijn precies de illustratie: ruimte eromheen regel je
 * met CSS, niet met transparante pixels.
 */
export const siteLogo: ImageAsset = {
  src: "/media/brand/logo.webp",
  alt: site.name,
  width: 560,
  height: 105,
};

/** De vaste routes. Eén plek, zodat links niet uiteenlopen. */
export const portfolioHref = "/portfolio";
export const casesHref = "/cases";
export const eventsHref = "/events";
export const dienstenHref = "/diensten";
export const overOnsHref = "/over-ons";
export const contactHref = "/contact";
export const termsHref = "/algemene-voorwaarden";
export const privacyHref = "/privacyverklaring";

/**
 * De hoofdnavigatie. Vijf eigen pagina's, geen ankers meer.
 *
 * Elk item wijst naar een echte pagina en niet naar een blok op de homepage.
 * Zo'n blok is een voorproefje; de pagina is het volledige verhaal met een
 * eigen kop en een eigen adres. Wie in het menu op "Cases" of "Diensten" tikt
 * bedoelt dat laatste, en op een telefoon is het verschil extra groot: bij een
 * anker kwam je na een halve seconde scrollen midden op de homepage uit.
 *
 * Diensten staat vooraan. Iemand die hier komt om iets te laten maken zoekt
 * eerst wat we doen; het werk zelf is het bewijs daarna. De ankers `#diensten`
 * en `#werkwijze` bestaan nog wél op de homepage, zodat oude links en gedeelde
 * adressen blijven werken.
 */
export const navLinks: readonly NavLink[] = [
  { label: "Diensten", href: dienstenHref },
  { label: "Portfolio", href: portfolioHref },
  { label: "Cases", href: casesHref },
  // Events staat er niet tussen zolang er niets op de agenda staat: een menu-item
  // naar een lege agenda belooft iets wat er niet is. De pagina bestaat wel.
  // Terugzetten zodra er een event gepland is (zie `events` in events.ts).
  { label: "Over Ons", href: overOnsHref },
];

export const primaryCta: CtaLink = { label: "Let's Talk", href: contactHref };
