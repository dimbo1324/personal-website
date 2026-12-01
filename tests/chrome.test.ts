// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DOCK_AFTER_PX,
  IDLE_HIDE_MS,
  SCROLL_HIDE_MS,
  TOP_ZONE_PX,
  chromeLayout,
  pointerZone,
  scrollIntent,
} from "../src/scripts/site/features/chrome/chromePolicy";
import { AutoHideChrome } from "../src/scripts/site/features/chrome/AutoHideChrome";
import { DockLabel } from "../src/scripts/site/features/chrome/DockLabel";
import { SectionMap } from "../src/scripts/site/features/orbit/SectionMap";
import { ScrollSpy } from "../src/scripts/site/features/nav/ScrollSpy";
import { SafeStorage } from "../src/scripts/site/core/storage";
import { Store } from "../src/scripts/site/core/store";
import type { AppState } from "../src/scripts/site/app/state";
import type { ScrollService, ScrollState } from "../src/scripts/site/features/scroll/ScrollService";
import { I18nService } from "../src/scripts/site/i18n/service";
import en from "../src/scripts/site/i18n/locales/en";
import es from "../src/scripts/site/i18n/locales/es";
import ru from "../src/scripts/site/i18n/locales/ru";
import { setBody } from "./helpers/dom";

const i18n = new I18nService({ dictionaries: { en, es, ru }, initial: "en" });

type FakeScroll = ScrollService & { move(y: number): void };

function fakeScroll(y = 0): FakeScroll {
  let state: ScrollState = { y, progress: 0, viewportHeight: 800 };
  const listeners = new Set<(value: ScrollState) => void>();
  return {
    get state() {
      return state;
    },
    subscribe(callback: (value: ScrollState) => void): () => void {
      listeners.add(callback);
      callback(state);
      return () => listeners.delete(callback);
    },
    move(next: number): void {
      state = { ...state, y: next };
      for (const listener of listeners) listener(state);
    },
  } as unknown as FakeScroll;
}

function newStore(): Store<AppState> {
  return new Store<AppState>({
    theme: "dark",
    activeSection: "overview",
    heroScene: 0,
    simRunning: true,
    cycle: 1,
    widgetState: "closed",
    widgetMaximized: false,
  });
}

const html = document.documentElement;

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.body.className = "";
  delete html.dataset.header;
  delete html.dataset.dock;
});

describe("chrome policy", () => {
  it("detects the edges, counting the bars' own height", () => {
    expect(pointerZone(40, 800, 64, 0)).toEqual({ nearTop: true, nearBottom: false });
    expect(pointerZone(400, 800, 64, 56)).toEqual({ nearTop: false, nearBottom: false });
    expect(pointerZone(790, 800, 0, 0)).toEqual({ nearTop: false, nearBottom: true });
  });

  it("keeps the header on the first screen and the dock off it", () => {
    const base = { pinned: false, concealed: true, nearTop: false, nearBottom: false };
    expect(chromeLayout({ ...base, y: 0 })).toEqual({ header: true, dock: false });
    expect(chromeLayout({ ...base, y: DOCK_AFTER_PX })).toEqual({ header: false, dock: false });
    expect(chromeLayout({ ...base, concealed: false, y: DOCK_AFTER_PX })).toEqual({
      header: true,
      dock: true,
    });
    expect(chromeLayout({ ...base, nearBottom: true, y: 900 })).toEqual({
      header: false,
      dock: true,
    });
    expect(chromeLayout({ ...base, pinned: true, y: 900 })).toEqual({ header: true, dock: true });
  });

  it("reads intent from the scroll direction", () => {
    expect(scrollIntent(TOP_ZONE_PX - 1, 400)).toBe("reveal");
    expect(scrollIntent(500, 520)).toBe("reveal");
    expect(scrollIntent(520, 500)).toBe("hide-soon");
    expect(scrollIntent(500, 500)).toBe("idle");
    expect(scrollIntent(500, 503)).toBe("idle");
  });
});

describe("AutoHideChrome", () => {
  function mount(scroll = fakeScroll()) {
    setBody(`
      <header data-js="site-header"><a id="home" href="#">home</a></header>
      <div data-js="dock"><button data-js="chrome-pin"></button></div>
    `);
    const root = document.querySelector<HTMLElement>("[data-js='site-header']") as HTMLElement;
    const chrome = new AutoHideChrome(root, {
      dock: document.querySelector<HTMLElement>("[data-js='dock']"),
      pin: document.querySelector<HTMLButtonElement>("[data-js='chrome-pin']"),
      scroll,
      i18n,
      storage: new SafeStorage("test"),
    }).mount();
    return {
      chrome,
      scroll,
      pin: document.querySelector<HTMLButtonElement>("[data-js='chrome-pin']"),
    };
  }

  it("folds both bars after scrolling down and brings them back on a scroll up", () => {
    const { scroll } = mount();
    expect(html.dataset.header).toBe("shown");
    expect(html.dataset.dock).toBe("hidden");

    scroll.move(900);
    expect(html.dataset.dock).toBe("shown");
    vi.advanceTimersByTime(SCROLL_HIDE_MS);
    expect(html.dataset.header).toBe("hidden");
    expect(html.dataset.dock).toBe("hidden");

    scroll.move(880);
    expect(html.dataset.header).toBe("shown");
    expect(html.dataset.dock).toBe("shown");
    vi.advanceTimersByTime(IDLE_HIDE_MS);
    expect(html.dataset.header).toBe("hidden");
  });

  it("reveals the header when the pointer reaches the top edge", () => {
    const { scroll } = mount();
    scroll.move(900);
    vi.advanceTimersByTime(SCROLL_HIDE_MS);
    window.dispatchEvent(new MouseEvent("pointermove", { clientY: 5 }));
    expect(html.dataset.header).toBe("shown");
    window.dispatchEvent(new MouseEvent("pointermove", { clientY: 400 }));
    vi.advanceTimersByTime(IDLE_HIDE_MS);
    expect(html.dataset.header).toBe("hidden");
  });

  it("stays put while focus is inside a bar or a layer holds the scroll lock", () => {
    const { scroll } = mount();
    document.getElementById("home")?.focus();
    scroll.move(900);
    vi.advanceTimersByTime(SCROLL_HIDE_MS);
    expect(html.dataset.header).toBe("shown");

    document.getElementById("home")?.blur();
    document.body.classList.add("is-scroll-locked");
    scroll.move(1000);
    vi.advanceTimersByTime(SCROLL_HIDE_MS);
    expect(html.dataset.header).toBe("shown");
  });

  it("pins the bars, labels the pin and remembers the choice", () => {
    const { chrome, scroll, pin } = mount();
    pin?.click();
    expect(chrome.pinned).toBe(true);
    expect(pin?.getAttribute("aria-pressed")).toBe("true");
    expect(pin?.getAttribute("aria-label")).toBe(en["dock.unpin"]);
    expect(window.localStorage.getItem("test.chrome-pinned")).toBe("true");

    scroll.move(900);
    vi.advanceTimersByTime(IDLE_HIDE_MS);
    expect(html.dataset.header).toBe("shown");
    expect(html.dataset.dock).toBe("shown");

    pin?.click();
    expect(pin?.getAttribute("aria-label")).toBe(en["dock.pin"]);
    vi.advanceTimersByTime(IDLE_HIDE_MS);
    expect(html.dataset.header).toBe("hidden");
  });

  it("clears its marks on destroy", () => {
    const { chrome } = mount();
    chrome.destroy();
    expect(html.dataset.header).toBeUndefined();
    expect(html.dataset.dock).toBeUndefined();
  });
});

describe("DockLabel", () => {
  it("shows the active section's title and index", () => {
    setBody(`
      <span data-js="dock-label">
        <span data-dock-index>00</span>
        <span data-dock-section="overview" data-dock-index="00">Overview</span>
        <span data-dock-section="cases" data-dock-index="02" hidden>Cases</span>
      </span>
    `);
    const store = newStore();
    const root = document.querySelector<HTMLElement>("[data-js='dock-label']") as HTMLElement;
    new DockLabel(root, store).mount();
    store.set("activeSection", "cases");
    const cases = root.querySelector<HTMLElement>("[data-dock-section='cases']");
    const overview = root.querySelector<HTMLElement>("[data-dock-section='overview']");
    expect(cases?.hidden).toBe(false);
    expect(overview?.hidden).toBe(true);
    expect(root.querySelector("span[data-dock-index]:not([data-dock-section])")?.textContent).toBe(
      "02",
    );
    store.set("activeSection", "unknown");
    expect(overview?.hidden).toBe(false);
  });
});

describe("SectionMap", () => {
  function mountMap(onSelect = vi.fn()) {
    setBody(`
      <button data-js="map-open">Map</button>
      <div data-js="section-map" hidden aria-hidden="true">
        <button data-map-close>x</button>
        <button data-map-target="overview">Overview</button>
        <button data-map-target="cases">Cases</button>
      </div>
    `);
    const opener = document.querySelector<HTMLElement>("[data-js='map-open']") as HTMLElement;
    const root = document.querySelector<HTMLElement>("[data-js='section-map']") as HTMLElement;
    const map = new SectionMap(root, {
      openers: [opener],
      current: () => "cases",
      onSelect,
    }).mount();
    return { map, opener, root, onSelect };
  }

  it("opens on the current section and restores focus on Escape", () => {
    const { map, opener, root } = mountMap();
    opener.focus();
    opener.click();
    expect(map.isOpen).toBe(true);
    expect(root.hidden).toBe(false);
    expect(opener.getAttribute("aria-expanded")).toBe("true");
    expect(document.body.classList.contains("is-scroll-locked")).toBe(true);
    const current = root.querySelector<HTMLElement>("[data-map-target='cases']");
    expect(document.activeElement).toBe(current);
    expect(current?.getAttribute("aria-current")).toBe("true");

    root.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(map.isOpen).toBe(false);
    expect(root.hidden).toBe(true);
    expect(document.activeElement).toBe(opener);
    expect(document.body.classList.contains("is-scroll-locked")).toBe(false);
  });

  it("hands the picked section over and closes", () => {
    const { map, root, onSelect } = mountMap();
    map.toggle();
    root.querySelector<HTMLElement>("[data-map-target='overview']")?.click();
    expect(onSelect).toHaveBeenCalledWith("overview");
    expect(map.isOpen).toBe(false);
  });

  it("closes from the close button and toggles", () => {
    const { map, root } = mountMap();
    map.open();
    root.querySelector<HTMLElement>("[data-map-close]")?.click();
    expect(map.isOpen).toBe(false);
    map.toggle();
    map.toggle();
    expect(map.isOpen).toBe(false);
  });

  it("keeps Tab inside the dialog", () => {
    const { map, root } = mountMap();
    map.open();
    const buttons = Array.from(root.querySelectorAll<HTMLElement>("button"));
    const last = buttons.at(-1) as HTMLElement;
    const first = buttons[0] as HTMLElement;
    last.focus();
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    expect(document.activeElement).toBe(first);
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true }));
    expect(document.activeElement).toBe(last);
  });
});

describe("ScrollSpy with orbital decks", () => {
  it("lets a deck stand for its active slide and refreshes on demand", () => {
    setBody('<section id="overview"></section><div id="deck-work"></div>');
    const [overview, deck] = Array.from(document.body.children) as HTMLElement[];
    const store = newStore();
    const scroll = fakeScroll(500);
    let active = "telemetry";
    vi.spyOn(overview as HTMLElement, "getBoundingClientRect").mockReturnValue({
      top: -900,
    } as DOMRect);
    vi.spyOn(deck as HTMLElement, "getBoundingClientRect").mockReturnValue({ top: 0 } as DOMRect);
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 10000,
    });
    const spy = new ScrollSpy([overview as HTMLElement, deck as HTMLElement], store, scroll, {
      resolve: (element) => (element.id === "deck-work" ? active : element.id),
    });
    spy.start();
    expect(store.get("activeSection")).toBe("telemetry");
    active = "gallery";
    spy.navigateTo("overview");
    spy.refresh();
    expect(store.get("activeSection")).toBe("gallery");
  });
});
