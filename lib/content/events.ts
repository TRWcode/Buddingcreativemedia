import type { CtaLink, ImageAsset, SectionIntro } from "./types";
import type { FormField } from "./forms";
import { contactHref, eventsHref } from "./site";

export type EventDetailIcon = "calendar" | "clock" | "pin";

export interface EventDetail {
  readonly icon: EventDetailIcon;
  readonly value: string;
}

/** De vorm die de kaart op de homepage rendert. */
export interface EventCard {
  readonly ribbon: string;
  readonly title: string;
  readonly description: string;
  readonly details: readonly EventDetail[];
  readonly image: ImageAsset;
}

export interface EventItem {
  readonly id: string;
  readonly title: string;
  /** Korte typering, bijvoorbeeld "Cursus" of "Portretdag". */
  readonly kind: string;
  readonly description: string;
  /** ISO-datum. Bepaalt de volgorde én of het event al geweest is. */
  readonly date: string;
  readonly duration?: string;
  readonly location: string;
  readonly price?: string;
  /** Aantal plekken, alleen zinvol zolang je je nog kunt aanmelden. */
  readonly spots?: string;
  /**
   * Of je je nu kunt aanmelden. Staat los van de datum: een event kan al
   * aangekondigd zijn terwijl de inschrijving nog dicht is. Bij een event dat
   * geweest is doet dit veld niets meer.
   */
  readonly signupOpen?: boolean;
  /** Alleen nodig voor wat groot in beeld komt; het archief toont geen beeld. */
  readonly image?: ImageAsset;
}

export const eventsIntro: SectionIntro = {
  eyebrow: "Nieuwste event",
  title: "Events",
  description:
    "Workshops en portretdagen die we zelf organiseren, op locatie of in onze portretstudio.",
};

export const eventsPage = {
  eyebrow: "Agenda",
  heading: ["Events", "& workshops"] as const,
  metaTitle: "Events",
  metaDescription:
    "Workshops en portretdagen van Budding Creative Media in Almere. Bekijk wat eraan komt en waar je je nu voor kunt aanmelden.",
  intro:
    "We organiseren workshops en portretdagen, op locatie of in onze portretstudio, waarop je jezelf of je team professioneel kunt laten vastleggen.",
  openHeading: "Nu open",
  openEmpty:
    "Op dit moment staat er geen inschrijving open. Laat je naam achter en je hoort het als de volgende datum bekend is.",
  upcomingHeading: "Binnenkort",
  pastHeading: "Geweest",
  pastIntro:
    "Wat we eerder deden. Aanmelden kan hier niet meer; wil je weten wanneer er weer iets is, laat dan je naam achter.",
  signupLabel: "Aanmelden",
  soonLabel: "Inschrijving opent later",
  moreLabel: "Bekijk de agenda",
} as const;

/**
 * De agenda, nieuwste bovenaan. Of iets in "binnenkort" of in "geweest" belandt
 * volgt uit `date` en niet uit een veld dat iemand moet omzetten — een event
 * dat voorbij is verhuist dus vanzelf naar het archief.
 *
 * Alleen wat echt georganiseerd is. Er stonden hier eerder verzonnen cursussen
 * en workshops om te laten zien hoe de agenda werkt; die zijn eruit, want de
 * site kondigde daarmee dingen aan die niet bestonden.
 *
 * Een nieuw event: zet het hier bovenaan met `signupOpen: true` en een
 * `image`. Zet daarna "Events" terug in `navLinks` en `footerNav`; zolang er
 * niets op de rol staat, staat het niet in het menu.
 */
export const events: readonly EventItem[] = [
  {
    // Van de eventpagina op Erwins eigen site.
    id: "mini-shoot-almere-2025",
    title: "Mini-shoot Almere",
    kind: "Portretdag",
    description:
      "In 30 minuten maken we frisse, professionele beelden die je meteen kunt inzetten voor je website en socials. Snel, relaxed en resultaatgericht.",
    date: "2025-10-14",
    duration: "30 minuten per tijdslot",
    location: "Almere",
    price: "Gratis",
  },
];

/**
 * Splitst de agenda op de dag van vandaag.
 *
 * Wordt bij het renderen aangeroepen en niet één keer bij het laden van de
 * module, want dan zou de peildatum die van de build zijn en zou de agenda
 * blijven staan waar hij stond. De pagina zet daarom ook een `revalidate`.
 */
export function splitEvents(now: Date = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const at = (event: EventItem) => new Date(event.date).getTime();

  const upcoming = events
    .filter((event) => at(event) >= today)
    .sort((a, b) => at(a) - at(b));

  const past = events.filter((event) => at(event) < today).sort((a, b) => at(b) - at(a));

  return {
    /** Waar je je nu voor kunt aanmelden. Krijgt de meeste ruimte. */
    open: upcoming.filter((event) => event.signupOpen),
    /** Wel aangekondigd, nog niet open. */
    announced: upcoming.filter((event) => !event.signupOpen),
    upcoming,
    past,
  };
}

const dutchDate = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dutchDateShort = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatEventDate(iso: string): string {
  return dutchDate.format(new Date(iso));
}

export function formatEventDateShort(iso: string): string {
  return dutchDateShort.format(new Date(iso));
}

/** Eén event op id. */
export function findEvent(id: string): EventItem | undefined {
  return events.find((event) => event.id === id);
}

/**
 * Of je je voor dit event nu kunt aanmelden: de inschrijving staat open en de
 * datum is nog niet geweest. Het formulier en de pagina eromheen gebruiken
 * allebei deze test, zodat een gesloten aanmelding nergens half open staat.
 */
export function canSignUp(event: EventItem, now: Date = new Date()): boolean {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Boolean(event.signupOpen) && new Date(event.date).getTime() >= today;
}

/** Vertaalt een event naar de kaartvorm die de homepage al rendert. */
export function toEventCard(event: EventItem, fallbackImage: ImageAsset): EventCard {
  const details: EventDetail[] = [
    { icon: "calendar", value: formatEventDate(event.date) },
    ...(event.duration ? [{ icon: "clock" as const, value: event.duration }] : []),
    { icon: "pin", value: event.location },
  ];

  return {
    ribbon: event.signupOpen ? "Open" : "Binnenkort",
    title: event.title,
    description: event.description,
    details,
    image: event.image ?? fallbackImage,
  };
}

/** Valt in als een event zelf geen beeld draagt. */
export const eventFallbackImage: ImageAsset = {
  src: "/media/events/mini-shoot-almere.jpg",
  alt: "Zakelijk portret op kantoor: vrouw met een kop koffie in een lichte werkruimte",
  width: 1600,
  height: 1068,
};


export { eventsHref };

export const eventsCta: CtaLink = { label: eventsPage.moreLabel, href: eventsHref };

/** Het aanmeldformulier van één event. */
export function eventSignupHref(id: string): string {
  return `${eventsHref}/${id}/aanmelden`;
}

/** Waar je heen gaat als er niets open staat: gewoon het contactformulier. */
export const eventNotifyHref = contactHref;

/**
 * De velden van het aanmeldformulier.
 *
 * Bewust kort. Dit is een aanmelding en geen intake: alles wat je later ook nog
 * kunt vragen, vraag je later. Wat hier staat is wat je nodig hebt om iemand
 * een plek te geven en een factuur te sturen.
 */
export const eventSignupFields: readonly FormField[] = [
  {
    name: "naam",
    label: "Naam",
    type: "text",
    required: true,
    autoComplete: "name",
    placeholder: "Voor- en achternaam",
    half: true,
  },
  {
    name: "email",
    label: "E-mailadres",
    type: "email",
    required: true,
    autoComplete: "email",
    placeholder: "naam@bedrijf.nl",
    half: true,
  },
  {
    name: "telefoon",
    label: "Telefoon",
    type: "tel",
    autoComplete: "tel",
    placeholder: "Optioneel",
    half: true,
  },
  {
    name: "aantal",
    label: "Aantal personen",
    type: "number",
    required: true,
    min: 1,
    max: 10,
    half: true,
  },
  {
    name: "bedrijf",
    label: "Bedrijf",
    type: "text",
    autoComplete: "organization",
    placeholder: "Optioneel, voor op de factuur",
    half: true,
  },
  {
    name: "ervaring",
    label: "Hoeveel ervaring heb je?",
    type: "select",
    options: ["Ik begin net", "Ik doe het af en toe", "Ik werk er regelmatig mee"],
    hint: "Handig om te weten, zodat we het tempo op de groep afstemmen.",
    half: true,
  },
  {
    name: "opmerking",
    label: "Iets wat we moeten weten?",
    type: "textarea",
    placeholder:
      "Waar wil je vooral mee aan de slag, of iets waar we rekening mee moeten houden.",
  },
  {
    name: "akkoord",
    label: "Ik ga akkoord met de algemene voorwaarden en de annuleringsregeling.",
    type: "checkbox",
    required: true,
  },
];

export const eventSignupPage = {
  eyebrow: "Aanmelden",
  backLabel: "Terug naar de agenda",
  formHeading: "Jouw gegevens",
  submitLabel: "Aanmelding versturen",
  submitPendingLabel: "Bezig met versturen",
  /**
   * Wat er na het versturen gebeurt. Er is nog geen online betaling, dus dit
   * zegt eerlijk dat de plek pas vaststaat als wij bevestigen.
   */
  afterHeading: "Wat er daarna gebeurt",
  afterSteps: [
    "Je krijgt binnen een werkdag een bevestiging van ons.",
    "Daarin staat of er plek is en hoe je betaalt.",
    "Je plek staat vast zodra de betaling binnen is.",
  ],
  successHeading: "Aanmelding verstuurd",
  successBody:
    "Bedankt, we hebben je aanmelding binnen. Je krijgt binnen een werkdag bericht over je plek en de betaling.",
  fullHeading: "Deze aanmelding is gesloten",
  fullBody:
    "Voor dit event kun je je niet meer aanmelden. Bekijk de agenda voor wat er nog aankomt.",
} as const;
