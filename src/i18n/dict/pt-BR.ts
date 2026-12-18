import type { PartialDictionary } from "../types.ts";

/**
 * Portuguese (Brazil): off. Drafts of the menu and the first screen from the mockup, kept so they are not lost.
 * Fill the rest, then set `enabled: true` in `src/i18n/locales.ts`; the build names what is missing.
 */
const dict = {
  nav: {
    home: "Início",
    how: "Como funciona",
    security: "Segurança",
    inside: "Por dentro",
  },
  cta: "Fale comigo",
  hero: {
    title: ["Sem cartão. Sem celular.", "Só um sorriso."],
    sub: "Com o Celeste, as pessoas pagam no caixa com o rosto e um sorriso. Um protótipo funcional, com servidor em Rust, criado por um desenvolvedor independente.",
    hint: "Puxe a linha",
    paid: "Pago. É só isso.",
  },
} satisfies PartialDictionary;

export default dict;
