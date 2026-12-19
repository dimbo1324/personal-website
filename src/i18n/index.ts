import { getDictionary } from "./dictionaries.ts";
import { type Locale, type LocaleCode, getLocale } from "./locales.ts";
import type { Dictionary } from "./types.ts";

export type Values = Record<string, string | number>;

/** Join the last two words with a no-break space: "2026 г." never splits. */
const keepTail = (s: string) => s.replace(/ (?=\S+$)/, "\u00a0");

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface I18n {
  locale: Locale;
  code: LocaleCode;
  t: Dictionary;
  /** A number in the language's own format: 115,000 or 115 000. */
  num: (n: number, options?: Intl.NumberFormatOptions) => string;
  /** A whole amount of money: $5 or 5 $. */
  money: (amount: number, currency?: string) => string;
  /** Month and year from an ISO date: December 2026, декабрь 2026 г. */
  month: (iso: string) => string;
  /** A full date: December 3, 2026, 3 декабря 2026 г. */
  date: (iso: string) => string;
  /** Month and year in the form that follows "since": December 2026, (с) декабря 2026 г. */
  sinceMonth: (iso: string) => string;
  /** A plain string with `{name}` values filled in. Numbers are formatted for the language. */
  fill: (template: string, values?: Values) => string;
  /** Safe HTML: escapes the text, then `**bold**`, `{name}` and `\n` line breaks. */
  rich: (template: string, values?: Values) => string;
}

export function useI18n(code: LocaleCode): I18n {
  const locale = getLocale(code);
  const t = getDictionary(code);
  const num = (n: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(code, options).format(n);
  const value = (v: string | number) => (typeof v === "number" ? num(v) : v);
  const fill = (template: string, values: Values = {}) =>
    template.replace(/\{(\w+)\}/g, (all, key: string) =>
      key in values ? value(values[key] as string | number) : all,
    );
  const rich = (template: string, values: Values = {}) =>
    escapeHtml(template)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\{(\w+)\}/g, (all, key: string) =>
        key in values ? escapeHtml(value(values[key] as string | number)) : all,
      )
      .replace(/\n/g, "<br>");
  return {
    locale,
    code,
    t,
    num,
    money: (amount, currency = "USD") =>
      new Intl.NumberFormat(code, {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
        maximumFractionDigits: 0,
      }).format(amount),
    month: (iso) =>
      keepTail(
        new Intl.DateTimeFormat(code, { month: "long", year: "numeric", timeZone: "UTC" }).format(
          new Date(iso),
        ),
      ),
    date: (iso) =>
      keepTail(
        new Intl.DateTimeFormat(code, {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(iso)),
      ),
    sinceMonth: (iso) => {
      // Format with the day, then drop the day: Intl then gives the month in the right case.
      const parts = new Intl.DateTimeFormat(code, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).formatToParts(new Date(iso));
      const at = parts.findIndex((p) => p.type === "day");
      if (at >= 0) parts.splice(at, parts[at + 1]?.type === "literal" ? 2 : 1);
      return keepTail(
        parts
          .map((p) => p.value)
          .join("")
          .trim(),
      );
    },
    fill,
    rich,
  };
}

/**
 * The longest run of a text that cannot break (words joined by no-break spaces count as one).
 * Big headings use it to stay within their column in any language: see `.fit` in global.css.
 */
export function longest(text: string | readonly string[]): number {
  const all = typeof text === "string" ? [text] : text;
  return Math.max(1, ...all.flatMap((t) => t.split(/[ \n]+/)).map((w) => [...w].length));
}

export { escapeHtml };
