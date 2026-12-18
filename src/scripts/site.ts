/** Every page: theme, menu, language links. The home page also wakes its scenes. */
import { initHeader } from "./header";
import { initHero } from "./hero";
import { initLangLinks } from "./lang";
import { initRust } from "./rust";
import { initTheme } from "./theme";

initTheme();
initHeader();
initLangLinks();

// Not just [data-hero]: <html> carries data-hero="day" once the visitor has smiled.
const hero = document.querySelector<HTMLElement>("section[data-hero]");
if (hero) initHero(hero);

const rust = document.querySelector<HTMLElement>("[data-rust]");
if (rust) initRust(rust);
