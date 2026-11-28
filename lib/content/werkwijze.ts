import type { SectionIntro } from "./types";

export interface ProcessStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

/**
 * Deze tekst staat op twee plekken: als blok op de homepage en als hoofdstuk
 * "Hoe we werken" op `/over-ons`. Vandaar één bron — bij twee kopieën staat er
 * na de eerste tekstwijziging op de ene pagina iets anders dan op de andere.
 *
 * De eyebrow zegt "Over ons" en niet "Onze werkwijze". Op de homepage is dit
 * het blok waar de bezoeker landt als hij naar het bedrijf zoekt, en een kop
 * die anders heet dan waar je op klikte leest als verkeerd terechtgekomen. Op
 * `/over-ons` staat er een eigen eyebrow boven, want dáár is dit wél alleen de
 * werkwijze. Het anker `#werkwijze` blijft bestaan voor gedeelde oude links.
 */
export const werkwijzeIntro: SectionIntro & { readonly titleLines: readonly string[] } = {
  eyebrow: "Over ons",
  title: "Beeld dat blijft hangen",
  /** Laatste regel krijgt de accentkleur. */
  titleLines: ["Beeld dat", "blijft", "hangen"],
  // De eigen tekst van de klant, van de oude homepage. Die zegt waarom je met
  // ons werkt; een zin die aankondigt dat er stappen volgen zegt niets.
  description:
    "Bij Budding Creative Media hechten we veel waarde aan een fijne samenwerking, en dat zie je terug in het resultaat. We geloven in creativiteit, duidelijke communicatie en werk dat echt impact maakt, met plezier en betrokkenheid.",
};

/**
 * De drie koppen en de teksten bij één en drie zijn die van de klant zelf.
 *
 * Bij "Helder en prettig contact" stond op de oude site per ongeluk de tekst
 * over onopvallend werken op locatie (gekopieerd van eventfotografie). Daarom
 * is hier de kop gehouden en de tekst gerepareerd, en niet andersom: snel en
 * prettig schakelen is precies wat klanten in hun reviews het vaakst noemen.
 */
export const processSteps: readonly ProcessStep[] = [
  {
    id: "focus",
    title: "Creatief met focus",
    description:
      "We denken creatief mee in beeld én boodschap, zodat elk resultaat echt werkt voor jouw doel.",
  },
  {
    id: "contact",
    title: "Helder en prettig contact",
    description:
      "Je hebt één aanspreekpunt en weet vooraf wat je krijgt. Korte lijnen, geen jargon en snel schakelen.",
  },
  {
    id: "plezier",
    title: "Betrokken en met plezier",
    description:
      "We zijn persoonlijk betrokken, houden van ons vak en werken graag samen aan iets moois.",
  },
];
