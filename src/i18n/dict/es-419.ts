import type { PartialDictionary } from "../types.ts";

/**
 * Spanish (Latin America): off. Drafts of the menu and the first screen from the mockup, kept so they are not lost.
 * Fill the rest, then set `enabled: true` in `src/i18n/locales.ts`; the build names what is missing.
 */
const dict = {
  nav: {
    home: "Inicio",
    how: "Cómo funciona",
    security: "Seguridad",
    inside: "Por dentro",
  },
  cta: "Contacto",
  hero: {
    title: ["Sin tarjeta. Sin teléfono.", "Solo una sonrisa."],
    sub: "Con Celeste, la gente paga en la caja con su cara y una sonrisa. Un prototipo que funciona, con servidor en Rust, creado por un desarrollador independiente.",
    hint: "Tira de la línea",
    paid: "Pagado. De eso se trata.",
  },
} satisfies PartialDictionary;

export default dict;
