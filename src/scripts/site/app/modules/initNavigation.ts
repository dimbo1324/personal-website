import { hook, hooks, queryAll } from "../../core/dom";
import { ScrollSpy } from "../../features/nav/ScrollSpy";
import { NavLinks } from "../../features/nav/NavLinks";
import { MobileMenu } from "../../features/nav/MobileMenu";
import { ScrollTopButton } from "../../features/scroll/ScrollTopButton";
import { OrbitDeck } from "../../features/orbit/OrbitDeck";
import { OrbitNavigator } from "../../features/orbit/OrbitNavigator";
import { DeckScrollChain } from "../../features/orbit/DeckScrollChain";
import { SectionMap } from "../../features/orbit/SectionMap";
import type { AppContext } from "../types";

const NAV_ALIASES = Object.freeze({ request: "contact" });

/**
 * Two axes of movement: the page scrolls down through its chapters (the direct children
 * of <main>), and the orbital decks turn sideways between the sections they hold. The wheel
 * and the scroll keys walk through every slide of a deck before the page moves on. Also
 * wires the desktop nav, the mobile drawer, the section map and back-to-top.
 */
export function initNavigation({ use, dispose, store, scroll, i18n }: AppContext): void {
  const decks = hooks("orbit-deck")
    .map((root) => use(root, (element) => new OrbitDeck(element)))
    .filter((deck): deck is OrbitDeck => deck !== null);

  const chapters = queryAll<HTMLElement>("#main > [id]");
  const spy = new ScrollSpy(chapters, store, scroll, {
    aliases: NAV_ALIASES,
    resolve: (element) => decks.find((deck) => deck.root === element)?.activeId ?? element.id,
  });
  dispose(spy.start());
  for (const deck of decks) dispose(deck.onChange(() => spy.refresh()));

  let navigator: OrbitNavigator | null = null;
  const map = use(
    hook("section-map"),
    (root) =>
      new SectionMap(root, {
        openers: hooks("map-open"),
        current: () => store.get("activeSection"),
        onSelect: (id) => navigator?.reveal(id),
      }),
  );
  navigator = use(
    document.documentElement,
    (root) =>
      new OrbitNavigator(root, {
        decks,
        onReveal: (id) => spy.navigateTo(id),
        ...(map ? { onMapKey: () => map.toggle() } : {}),
      }),
  );

  use(document.documentElement, (root) => new DeckScrollChain(root, { decks }));

  use(
    document.querySelector<HTMLElement>(".site-nav"),
    (root) =>
      new NavLinks(root, {
        links: queryAll<HTMLAnchorElement>("[data-nav]"),
        indicator: hook("nav-indicator"),
        spy,
        store,
        i18n,
      }),
  );
  use(
    hook<HTMLButtonElement>("menu-toggle"),
    (root) => new MobileMenu(root, hook("mobile-drawer") ?? document.createElement("div"), i18n),
  );
  use(
    hook<HTMLButtonElement>("scroll-top"),
    (root) =>
      new ScrollTopButton(root, {
        ring: document.querySelector<SVGCircleElement>('[data-js="scroll-ring"]'),
        scroll,
        onNavigate: () => spy.navigateTo("overview"),
      }),
  );
}
