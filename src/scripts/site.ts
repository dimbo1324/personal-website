/** Every page: theme, menu, language links. The home page also wakes its scenes. */
import { initHeader } from "./header";
import { initHero } from "./hero";
import { initLangLinks } from "./lang";
import { initRust } from "./rust";
import { initTheme } from "./theme";

initTheme();
initHeader();
initLangLinks();

const hero = document.querySelector<HTMLElement>("[data-hero]");
if (hero) initHero(hero);

const rust = document.querySelector<HTMLElement>("[data-rust]");
if (rust) initRust(rust);
