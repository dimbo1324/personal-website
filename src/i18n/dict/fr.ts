import type { PartialDictionary } from "../types.ts";

/**
 * French: off. Drafts of the menu and the first screen from the mockup, kept so they are not lost.
 * Fill the rest, then set `enabled: true` in `src/i18n/locales.ts`; the build names what is missing.
 */
const dict = {
  nav: {
    home: "Accueil",
    how: "Fonctionnement",
    security: "Sécurité",
    inside: "Coulisses",
  },
  cta: "Me contacter",
  hero: {
    title: ["Ni carte. Ni téléphone.", "Juste un sourire."],
    sub: "Avec Celeste, on paie en caisse avec son visage et un sourire. Un prototype qui fonctionne, avec un serveur en Rust, créé par un développeur indépendant.",
    hint: "Tirez la ligne",
    paid: "Payé. C’est toute l’idée.",
  },
} satisfies PartialDictionary;

export default dict;
