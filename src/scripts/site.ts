/** Every page: theme, menu, language links. The home page also wakes its scenes. */
import { initHeader } from "./header";
import { initHero } from "./hero";
import { initLangLinks } from "./lang";
import { initTheme } from "./theme";

initTheme();
initHeader();
initLangLinks();

const hero = document.querySelector<HTMLElement>("[data-hero]");
if (hero) initHero(hero);
