import type { PartialDictionary } from "../types.ts";

/**
 * Chinese (Simplified): off. Drafts of the menu and the first screen from the mockup, kept so they are not lost.
 * Fill the rest, then set `enabled: true` in `src/i18n/locales.ts`; the build names what is missing.
 */
const dict = {
  nav: {
    home: "首页",
    how: "工作原理",
    security: "安全",
    inside: "技术",
  },
  cta: "联系我",
  hero: {
    title: ["不用卡，不用手机。", "只需一个微笑。"],
    sub: "有了 Celeste，顾客在收银台用面孔和微笑就能付款。这是一个可运行的原型，服务器用 Rust 编写，由一位独立开发者打造。",
    hint: "向下拉这条线",
    paid: "已付款。就是这么简单。",
  },
} satisfies PartialDictionary;

export default dict;
