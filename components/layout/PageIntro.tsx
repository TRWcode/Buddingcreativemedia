import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { MaskedLines } from "@/components/ui/MaskedLines";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";
import { fadeIn } from "@/lib/motion";

/** De bovenruimte van elke pagina-opening: net genoeg om onder de vaste header vandaan te komen. */
export const pageIntroTop = "pt-[clamp(6.5rem,15vh,9rem)]";

interface PageIntroProps {
  readonly eyebrow: string;
  /** Twee regels; de tweede krijgt de accentkleur. */
  readonly lines: readonly [string, string];
  readonly intro: ReactNode;
  /**
   * Lettermaat van de kop. `long` voor koppen met een woord van elf tekens of
   * meer ("voorwaarden"): de regels zitten in een masker en kunnen niet
   * afbreken, dus wat niet past op 320px wordt afgekapt.
   */
  readonly size?: "default" | "long";
}

/**
 * De opening van een gewone pagina: eyebrow, kop en een korte intro.
 *
 * Vanaf de nav-breedte (900px) staat de intro naast de kop en niet eronder. Kop en
 * intro onder elkaar in een smalle kolom lieten rechts een half scherm leeg
 * en duwden het eigenlijke werk (het portfolio, de cases, het formulier) een
 * heel scherm naar beneden. Naast elkaar, met de onderkanten gelijk, is de
 * opening ongeveer half zo hoog en leest hij nog steeds als een kop.
 *
 * Op een telefoon blijft het onder elkaar, maar met minder lucht ertussen: daar
 * telt elke regel boven de vouw.
 */
export function PageIntro({ eyebrow, lines, intro, size = "default" }: PageIntroProps) {
  return (
    // Naast elkaar pas vanaf de nav-breedte. Daaronder houdt de kop naast een
    // intro van 24rem te weinig over voor "& workshops" of "voorwaarden".
    <header className="grid gap-5 nav:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] nav:items-end nav:gap-x-[clamp(2.5rem,6vw,6rem)]">
      <div>
        <Reveal trigger="mount" variants={fadeIn} className="mb-4 nav:mb-5">
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>

        <h1
          className={cn(
            "font-display font-bold uppercase leading-[0.92] tracking-headline",
            // Twee schalen: onder de nav-breedte loopt de kop mee met het
            // scherm, daarboven met de kolom die naast de intro overblijft.
            size === "long"
              ? "text-[clamp(1.9rem,8.5vw,4rem)] nav:text-[clamp(2.4rem,4.6vw,4.5rem)]"
              : "text-[clamp(2.6rem,10.5vw,4.5rem)] nav:text-[clamp(3.5rem,6.5vw,5.5rem)]",
          )}
        >
          <MaskedLines lines={[{ text: lines[0] }, { text: lines[1], accent: true }]} delay={0.15} />
        </h1>
      </div>

      <Reveal
        as="p"
        trigger="mount"
        variants={fadeIn}
        delay={0.6}
        className="max-w-[34rem] text-[1.02rem] leading-[1.65] text-muted nav:pb-1.5 nav:text-[1.05rem]"
      >
        {intro}
      </Reveal>
    </header>
  );
}
