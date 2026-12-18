/**
 * Every language the site can speak, in menu order.
 *
 * To turn a language on: fill its dictionary in `src/i18n/dict/<code>.ts` and set `enabled: true`.
 * Routes, the language menu, hreflang links and the sitemap are built from this list; components
 * never change. A language whose script needs its own font names a font package in `fonts`
 * (see `src/config/fonts.ts`); install that package when you switch the language on.
 */

export type NameOrder = "given-first" | "family-first";

export interface LocaleDef {
  /** BCP 47 tag: `lang`, `hreflang` and `Intl` use it as is. */
  readonly code: string;
  readonly enabled: boolean;
  /** The URL prefix: "" for the default language at `/`, otherwise `/<prefix>/`. */
  readonly prefix: string;
  /** The name in the language menu, in the language itself. Never a flag. */
  readonly label: string;
  /** The short form on the menu button. */
  readonly short: string;
  /** Open Graph locale. */
  readonly og: string;
  /** Order of the name fields in the form. */
  readonly nameOrder: NameOrder;
  /** Scale of the main headline against English, for languages with longer or wider words. */
  readonly heroScale: number;
  /** Subsets of Geologica worth preloading for this language. */
  readonly preload: readonly ("latin" | "latin-ext" | "cyrillic")[];
  /** Extra font families from `src/config/fonts.ts`, loaded on this language only. */
  readonly fonts: readonly ("noto-sans-sc" | "noto-sans-jp")[];
}

export const LOCALES = [
  {
    code: "en-US",
    enabled: true,
    prefix: "",
    label: "English (US)",
    short: "EN",
    og: "en_US",
    nameOrder: "given-first",
    heroScale: 1,
    preload: ["latin"],
    fonts: [],
  },
  {
    code: "ru",
    enabled: true,
    prefix: "ru",
    label: "Русский",
    short: "RU",
    og: "ru_RU",
    nameOrder: "given-first",
    heroScale: 0.84,
    preload: ["latin", "cyrillic"],
    fonts: [],
  },
  {
    code: "es-419",
    enabled: false,
    prefix: "es",
    label: "Español (Latinoamérica)",
    short: "ES",
    og: "es_LA",
    nameOrder: "given-first",
    heroScale: 0.9,
    preload: ["latin"],
    fonts: [],
  },
  {
    code: "pt-BR",
    enabled: false,
    prefix: "pt",
    label: "Português (Brasil)",
    short: "PT",
    og: "pt_BR",
    nameOrder: "given-first",
    heroScale: 0.93,
    preload: ["latin"],
    fonts: [],
  },
  {
    code: "fr",
    enabled: false,
    prefix: "fr",
    label: "Français",
    short: "FR",
    og: "fr_FR",
    nameOrder: "given-first",
    heroScale: 0.95,
    preload: ["latin"],
    fonts: [],
  },
  {
    code: "de",
    enabled: false,
    prefix: "de",
    label: "Deutsch",
    short: "DE",
    og: "de_DE",
    nameOrder: "given-first",
    heroScale: 0.9,
    preload: ["latin"],
    fonts: [],
  },
  {
    code: "zh-Hans",
    enabled: false,
    prefix: "zh",
    label: "简体中文",
    short: "中文",
    og: "zh_CN",
    nameOrder: "family-first",
    heroScale: 0.97,
    preload: ["latin"],
    fonts: ["noto-sans-sc"],
  },
  {
    code: "ja",
    enabled: false,
    prefix: "ja",
    label: "日本語",
    short: "日本語",
    og: "ja_JP",
    nameOrder: "family-first",
    heroScale: 0.76,
    preload: ["latin"],
    fonts: ["noto-sans-jp"],
  },
] as const satisfies readonly LocaleDef[];

export type Locale = (typeof LOCALES)[number];
export type LocaleCode = Locale["code"];
export type EnabledLocaleCode = Extract<Locale, { enabled: true }>["code"];

export const DEFAULT_LOCALE: LocaleCode = "en-US";

export const ENABLED_LOCALES: readonly Locale[] = LOCALES.filter((l) => l.enabled);

export function getLocale(code: LocaleCode): Locale {
  const locale = LOCALES.find((l) => l.code === code);
  if (!locale) throw new Error(`Unknown locale "${code}"`);
  return locale;
}

/** The menu name without the region in brackets: "English (US)" becomes "English". */
export function chipLabel(locale: Locale): string {
  return locale.label.replace(/\s*\(.*\)\s*$/, "");
}
