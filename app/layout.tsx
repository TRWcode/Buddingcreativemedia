import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cursor } from "@/components/layout/Cursor";
import { ImageGuard } from "@/components/layout/ImageGuard";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { ScrollTop } from "@/components/layout/ScrollTop";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { clashDisplay, satoshi } from "./fonts";
import { site } from "@/lib/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · Fotografie & Video uit Almere`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  keywords: [
    "fotografie Almere",
    "videografie Almere",
    "bedrijfsfotografie",
    "aftermovie",
    "eventfotografie",
    "zakelijke portretten",
  ],
  authors: [{ name: site.name }],
  openGraph: {
    type: "website",
    locale: "nl_NL",
    url: site.url,
    siteName: site.name,
    title: `${site.name} · Fotografie & Video uit Almere`,
    description: site.description,
    // Placeholder: vervang door een 1200×630 share-image zodra die er is.
    images: [{ url: "/media/hero/hero-ballonnen.jpg", width: 2560, height: 1708, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · Fotografie & Video uit Almere`,
    description: site.description,
    images: ["/media/hero/hero-ballonnen.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // `scroll-behavior: smooth` staat globaal in de CSS. Next 16 laat dat bij
    // routewissels standaard staan, waardoor de sprong naar boven bij het openen
    // van een casepagina als een lange scroll leest. Dit attribuut zet de oude
    // afhandeling terug: tijdens de navigatie even `auto`, daarna weer `smooth`.
    <html
      lang="nl"
      data-scroll-behavior="smooth"
      className={`${clashDisplay.variable} ${satoshi.variable}`}
    >
      <body>
        {/* Zonder JS blijven reveal-elementen anders op opacity 0 staan. */}
        <noscript>
          <style>{`[data-motion]{opacity:1!important;transform:none!important}`}</style>
        </noscript>

        <MotionProvider>
          <SmoothScroll />
          <ImageGuard />
          <a
            href="#top"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-1010 focus:rounded-pill focus:bg-brand focus:px-5 focus:py-3 focus:font-bold focus:text-white"
          >
            Naar hoofdinhoud
          </a>
          <Header />
          <main>{children}</main>
          <Footer />
          <ScrollTop />
          <Cursor />
        </MotionProvider>

        {/* Bezoekersstatistieken zonder cookies en zonder herkenning van
            individuele bezoekers. Daarom staat er geen cookiebanner op deze
            site en belooft de privacyverklaring dat er niets te weigeren valt.
            Ruil dit niet in voor een meting die dat wel doet zonder ook
            `lib/content/privacy.ts` aan te passen. */}
        <Analytics />
      </body>
    </html>
  );
}
