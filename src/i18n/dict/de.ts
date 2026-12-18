import type { PartialDictionary } from "../types.ts";

/**
 * German: off. Drafts of the menu and the first screen from the mockup, kept so they are not lost.
 * Fill the rest, then set `enabled: true` in `src/i18n/locales.ts`; the build names what is missing.
 */
const dict = {
  nav: {
    home: "Start",
    how: "So geht’s",
    security: "Sicherheit",
    inside: "Aufbau",
  },
  cta: "Kontakt",
  hero: {
    title: ["Keine Karte. Kein Handy.", "Nur ein Lächeln."],
    sub: "Mit Celeste bezahlt man an der Kasse mit Gesicht und Lächeln. Ein funktionierender Prototyp mit Rust-Server, gebaut von einem unabhängigen Entwickler.",
    hint: "Zieh die Linie nach unten",
    paid: "Bezahlt. Das ist die ganze Idee.",
  },
} satisfies PartialDictionary;

export default dict;
