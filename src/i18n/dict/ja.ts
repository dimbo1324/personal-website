import type { PartialDictionary } from "../types.ts";

/**
 * Japanese: off. Drafts of the menu and the first screen from the mockup, kept so they are not lost.
 * Fill the rest, then set `enabled: true` in `src/i18n/locales.ts`; the build names what is missing.
 */
const dict = {
  nav: {
    home: "ホーム",
    how: "しくみ",
    security: "安全性",
    inside: "中身",
  },
  cta: "お問い合わせ",
  hero: {
    title: ["カードも、スマホもいらない。", "笑顔ひとつで。"],
    sub: "Celesteなら、レジで顔と笑顔だけで支払えます。Rust製サーバーで動く試作版を、独立した開発者が一人でつくりました。",
    hint: "線を下に引いてください",
    paid: "お支払い完了。それだけです。",
  },
} satisfies PartialDictionary;

export default dict;
