"use client";

import { useEffect } from "react";

/**
 * Maakt het lastiger om foto's van de site te halen: geen "Afbeelding opslaan"
 * onder de rechtermuisknop, en geen foto naar het bureaublad slepen. Op een
 * telefoon doet `-webkit-touch-callout: none` in `globals.css` hetzelfde voor
 * lang drukken.
 *
 * Dit is een drempel en geen slot. Een screenshot werkt altijd, en de browser
 * moet de bestanden binnenhalen om ze te kunnen tonen. Het houdt de gewone
 * bezoeker tegen die even een foto wil meenemen, en meer kan een website niet.
 *
 * Er wordt gekeken of de klik binnen een zichtbare foto valt, op positie, en
 * niet naar het element dat de klik ontvangt. Over veel foto's ligt een
 * verloop of een bijschrift, en de grote foto op de homepage staat op
 * `pointer-events: none`; in beide gevallen is het doelwit niet de foto zelf,
 * en `elementsFromPoint` slaat zo'n foto zelfs helemaal over.
 *
 * Tekst blijft gewoon te kopiëren, en buiten foto's werkt het menu normaal:
 * een adres of telefoonnummer kopiëren hoort te kunnen.
 */
export function ImageGuard() {
  useEffect(() => {
    const overImage = (event: MouseEvent) =>
      Array.from(document.images).some((image) => {
        const rect = image.getBoundingClientRect();
        return (
          rect.width > 0 &&
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom &&
          getComputedStyle(image).visibility !== "hidden"
        );
      });

    const onContextMenu = (event: MouseEvent) => {
      // Wie tekst heeft geselecteerd wil die kopiëren, ook als die tekst op een
      // foto staat (de kop op de homepage). Dan blijft het menu gewoon open.
      if (window.getSelection()?.toString().trim()) return;
      if (overImage(event)) event.preventDefault();
    };

    const onDragStart = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
    };
  }, []);

  return null;
}
