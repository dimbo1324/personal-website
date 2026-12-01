// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrbitDeck } from "../src/scripts/site/features/orbit/OrbitDeck";
import { OrbitNavigator } from "../src/scripts/site/features/orbit/OrbitNavigator";
import { isEditableTarget } from "../src/scripts/site/features/orbit/ring";
import { setBody, stubMatchMedia } from "./helpers/dom";

const DECK = `
  <div class="deck" id="deck-work" data-deck="work" data-js="orbit-deck">
    <svg>
      <line data-deck-tick></line><line data-deck-tick></line><line data-deck-tick></line>
      <line data-deck-needle></line>
    </svg>
    <div role="tablist">
      <button role="tab" id="tab-a" aria-controls="a" data-deck-tab>Alpha</button>
      <button role="tab" id="tab-b" aria-controls="b" data-deck-tab>Beta</button>
      <button role="tab" id="tab-c" aria-controls="c" data-deck-tab>Gamma</button>
    </div>
    <button data-deck-step="-1" aria-label="Previous section"></button>
    <button data-deck-step="1" aria-label="Next section"></button>
    <div class="deck__viewport">
      <section id="a"><a id="a-link" href="#c">to c</a></section>
      <section id="b"><span id="deep-b" class="reveal">deep</span></section>
      <section id="c"><input id="field" /></section>
    </div>
  </div>
  <section id="after"><p id="plain">plain</p></section>
`;

function mountDeck(): OrbitDeck {
  const root = document.querySelector<HTMLElement>("[data-js='orbit-deck']");
  if (!root) throw new Error("deck missing");
  return new OrbitDeck(root).mount();
}

function slide(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`no #${id}`);
  return element;
}

beforeEach(() => {
  vi.useFakeTimers();
  stubMatchMedia(false);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  Element.prototype.scrollIntoView = vi.fn();
  setBody(DECK);
});

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.body.className = "";
});

describe("OrbitDeck", () => {
  it("shows only the first slide once mounted", () => {
    const deck = mountDeck();
    expect(deck.root.classList.contains("is-ready")).toBe(true);
    expect(deck.activeId).toBe("a");
    expect(slide("a").hidden).toBe(false);
    expect(slide("b").hidden).toBe(true);
    expect(slide("b").inert).toBe(true);
    expect(slide("b").getAttribute("aria-hidden")).toBe("true");
    expect(slide("a").getAttribute("role")).toBe("tabpanel");
    expect(slide("a").getAttribute("aria-labelledby")).toBe("tab-a");
    expect(slide("tab-a").getAttribute("aria-selected")).toBe("true");
  });

  it("refuses a tab whose slide is missing", () => {
    setBody(
      '<div data-js="orbit-deck"><button data-deck-tab aria-controls="nowhere"></button></div>',
    );
    const root = document.querySelector<HTMLElement>("[data-js='orbit-deck']");
    expect(() => new OrbitDeck(root as HTMLElement)).toThrow(/nowhere/);
  });

  it("turns with the wings, wraps around and animates the leaving slide", () => {
    const deck = mountDeck();
    const changes: string[] = [];
    deck.onChange(({ id }) => changes.push(id));

    document.querySelector<HTMLButtonElement>("[data-deck-step='-1']")?.click();
    expect(deck.activeId).toBe("c");
    expect(slide("c").classList.contains("ring-enter-from-left")).toBe(true);
    expect(slide("a").classList.contains("is-leaving")).toBe(true);
    expect(slide("a").hidden).toBe(false);

    vi.advanceTimersByTime(OrbitDeck.LEAVE_FALLBACK_MS);
    expect(slide("a").hidden).toBe(true);
    expect(slide("a").classList.contains("is-leaving")).toBe(false);

    document.querySelector<HTMLButtonElement>("[data-deck-step='1']")?.click();
    expect(deck.activeId).toBe("a");
    expect(slide("a").classList.contains("ring-enter-from-right")).toBe(true);
    expect(changes).toEqual(["c", "a"]);
    expect(deck.position.turn).toBe(0);
  });

  it("finishes the leave on animationend", () => {
    const deck = mountDeck();
    expect(slide("deep-b").classList.contains("is-inview")).toBe(false);
    deck.step(1);
    expect(slide("deep-b").classList.contains("is-inview")).toBe(true);
    slide("a").dispatchEvent(new Event("animationend"));
    expect(slide("a").hidden).toBe(true);
  });

  it("follows tab clicks and arrow keys on the tablist", () => {
    const deck = mountDeck();
    slide("tab-c").click();
    expect(deck.activeId).toBe("c");
    expect(slide("tab-c").tabIndex).toBe(0);
    expect(slide("tab-a").tabIndex).toBe(-1);

    slide("tab-c").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    expect(deck.activeId).toBe("a");
    expect(document.activeElement).toBe(slide("tab-a"));

    slide("tab-a").dispatchEvent(new KeyboardEvent("keydown", { key: "End" }));
    expect(deck.activeId).toBe("c");
    slide("tab-c").dispatchEvent(new KeyboardEvent("keydown", { key: "Home" }));
    expect(deck.activeId).toBe("a");
    slide("tab-a").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(deck.activeId).toBe("a");
  });

  it("rotates the needle and marks the active tick", () => {
    const deck = mountDeck();
    deck.step(1);
    const needle = document.querySelector<SVGElement>("[data-deck-needle]");
    expect(needle?.style.transform).toBe("rotate(120deg)");
    const ticks = document.querySelectorAll("[data-deck-tick]");
    expect(ticks[1]?.classList.contains("is-active")).toBe(true);
    expect(deck.root.dataset.active).toBe("b");
  });

  it("names the destination on a wing", () => {
    mountDeck();
    const next = document.querySelector<HTMLButtonElement>("[data-deck-step='1']");
    next?.dispatchEvent(new Event("pointerenter"));
    expect(next?.title).toBe("Next section: Beta");
  });

  it("steps on a horizontal wheel gesture with a cooldown", () => {
    const deck = mountDeck();
    vi.spyOn(performance, "now").mockReturnValue(1000);
    deck.root.dispatchEvent(new WheelEvent("wheel", { deltaX: 60, deltaY: 0 }));
    deck.root.dispatchEvent(new WheelEvent("wheel", { deltaX: 60, deltaY: 0 }));
    expect(deck.activeId).toBe("b");
    vi.spyOn(performance, "now").mockReturnValue(2000);
    deck.root.dispatchEvent(new WheelEvent("wheel", { deltaX: 5, deltaY: 80 }));
    expect(deck.activeId).toBe("b");
  });

  it("steps on a horizontal touch swipe", () => {
    const deck = mountDeck();
    const touch = (x: number, y: number) => ({ clientX: x, clientY: y }) as Touch;
    const start = new Event("touchstart") as TouchEvent;
    Object.defineProperty(start, "touches", { value: [touch(300, 100)] });
    const end = new Event("touchend") as TouchEvent;
    Object.defineProperty(end, "changedTouches", { value: [touch(150, 110)] });
    deck.root.dispatchEvent(start);
    deck.root.dispatchEvent(end);
    expect(deck.activeId).toBe("b");
  });

  it("scrolls back to its top when turned below the fold", () => {
    const deck = mountDeck();
    vi.spyOn(deck.root, "getBoundingClientRect").mockReturnValue({ top: -400 } as DOMRect);
    deck.step(1);
    expect(deck.root.scrollIntoView).toHaveBeenCalled();
  });

  it("locates the slide that holds an element", () => {
    const deck = mountDeck();
    expect(deck.slideOf(slide("deep-b"))).toBe(1);
    expect(deck.slideOf(slide("plain"))).toBe(-1);
  });
});

describe("OrbitNavigator", () => {
  function mountAll(onMapKey = vi.fn()) {
    const deck = mountDeck();
    const revealed: string[] = [];
    const navigator = new OrbitNavigator(document.documentElement, {
      decks: [deck],
      onReveal: (id) => revealed.push(id),
      onMapKey,
    }).mount();
    return { deck, navigator, revealed, onMapKey };
  }

  it("opens the slide behind an in-page link", () => {
    const { deck, revealed } = mountAll();
    const link = slide("a-link");
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(deck.activeId).toBe("c");
    expect(revealed).toEqual(["c"]);
    expect(window.location.hash).toBe("#c");
  });

  it("reveals deep targets and plain sections", () => {
    const { deck, navigator } = mountAll();
    expect(navigator.reveal("deep-b")).toBe(true);
    expect(deck.activeId).toBe("b");
    expect(navigator.reveal("plain")).toBe(true);
    expect(navigator.reveal("missing")).toBe(false);
    expect(navigator.reveal("")).toBe(false);
  });

  it("turns the deck in view with the arrow keys", () => {
    const { deck } = mountAll();
    vi.spyOn(deck.root, "getBoundingClientRect").mockReturnValue({
      top: 0,
      bottom: 2000,
    } as DOMRect);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(deck.activeId).toBe("b");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(deck.activeId).toBe("a");
  });

  it("leaves the arrows alone in fields, dialogs and while a layer is open", () => {
    const { deck } = mountAll();
    vi.spyOn(deck.root, "getBoundingClientRect").mockReturnValue({
      top: 0,
      bottom: 2000,
    } as DOMRect);
    deck.go(2, { user: false });
    slide("field").dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    expect(deck.activeId).toBe("c");

    document.body.classList.add("is-scroll-locked");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(deck.activeId).toBe("c");
  });

  it("opens the slide named by the initial hash", () => {
    history.replaceState(null, "", "#deep-b");
    const { deck } = mountAll();
    expect(deck.activeId).toBe("b");
  });

  it("asks for the map on M", () => {
    const { onMapKey } = mountAll();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true }));
    expect(onMapKey).toHaveBeenCalledOnce();
  });

  it("finds no deck in view when the reader is elsewhere", () => {
    const { deck, navigator } = mountAll();
    vi.spyOn(deck.root, "getBoundingClientRect").mockReturnValue({
      top: 2000,
      bottom: 3000,
    } as DOMRect);
    expect(navigator.deckInView()).toBeNull();
    slide("tab-b").focus();
    expect(navigator.deckInView()).toBe(deck);
  });
});

describe("isEditableTarget", () => {
  it("recognises form fields only", () => {
    setBody("<input id='i' /><textarea id='t'></textarea><div id='d'></div>");
    expect(isEditableTarget(document.getElementById("i"))).toBe(true);
    expect(isEditableTarget(document.getElementById("t"))).toBe(true);
    expect(isEditableTarget(document.getElementById("d"))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
