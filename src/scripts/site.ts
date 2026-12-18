/** Every page: theme, menu, language links, lines drawn by the scroll. The home page wakes its scenes. */
import { initDraw } from "./draw";
import { initHeader } from "./header";
import { initHero } from "./hero";
import { initLangLinks } from "./lang";
import { initMe } from "./me";
import { initReveal } from "./reveal";
import { initRust } from "./rust";
import { initTheme } from "./theme";
import { initVideo } from "./video";

initTheme();
initHeader();
initLangLinks();
initDraw();
initReveal();

const scenes: [string, (el: HTMLElement) => void][] = [
  // Not just [data-hero]: <html> carries data-hero="day" once the visitor has smiled.
  ["section[data-hero]", initHero],
  ["[data-rust]", initRust],
  ["#video", initVideo],
  ["[data-me]", initMe],
];
for (const [selector, init] of scenes) {
  const el = document.querySelector<HTMLElement>(selector);
  if (el) init(el);
}
