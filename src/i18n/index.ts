import { getDictionary } from "./dictionaries.ts";
import { type Locale, type LocaleCode, getLocale } from "./locales.ts";
import type { Dictionary } from "./types.ts";

export type Values = Record<string, string | number>;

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
      new Intl.DateTimeFormat(code, { month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(iso),
      ),
    fill,
    rich,
  };
}

export { escapeHtml };
