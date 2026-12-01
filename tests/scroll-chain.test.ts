// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  chainAction,
  slideBounds,
  wheelPixels,
} from "../src/scripts/site/features/orbit/scrollChain";
import { DeckScrollChain } from "../src/scripts/site/features/orbit/DeckScrollChain";
import { canScrollVertically } from "../src/scripts/site/features/orbit/ring";
import type { OrbitDeck } from "../src/scripts/site/features/orbit/OrbitDeck";
import { setBody } from "./helpers/dom";

describe("slideBounds", () => {
  const frame = { deckTop: 1000, topLine: 72, viewportHeight: 768, maxScroll: 9000 };

  it("ends a tall slide where its bottom meets the screen bottom", () => {
    expect(slideBounds({ ...frame, deckHeight: 1500 })).toEqual({ startY: 928, endY: 1732 });
  });

  it("starts and ends a short slide at the same place", () => {
    expect(slideBounds({ ...frame, deckHeight: 400 })).toEqual({ startY: 928, endY: 928 });
  });

  it("never asks for more than the page can scroll", () => {
    expect(slideBounds({ ...frame, deckHeight: 1500, maxScroll: 900 })).toEqual({
      startY: 900,
      endY: 900,
    });
    expect(slideBounds({ ...frame, deckTop: 10, deckHeight: 100 })).toEqual({
      startY: 0,
      endY: 0,
    });
  });
});

describe("chainAction", () => {
  const base = { startY: 1000, endY: 2000, index: 1, count: 3 };

  it("lets the page scroll inside a slide", () => {
    expect(chainAction({ ...base, scrollY: 1500, delta: 100 })).toEqual({ kind: "pass" });
    expect(chainAction({ ...base, scrollY: 1500, delta: -100 })).toEqual({ kind: "pass" });
    expect(chainAction({ ...base, scrollY: 1500, delta: 0 })).toEqual({ kind: "pass" });
  });

  it("stops at the end, then turns forward", () => {
    expect(chainAction({ ...base, scrollY: 1950, delta: 100 })).toEqual({ kind: "align", y: 2000 });
    expect(chainAction({ ...base, scrollY: 2001, delta: 100 })).toEqual({ kind: "turn", step: 1 });
  });

  it("stops at the start, then turns back", () => {
    expect(chainAction({ ...base, scrollY: 1050, delta: -100 })).toEqual({
      kind: "align",
      y: 1000,
    });
    expect(chainAction({ ...base, scrollY: 1000, delta: -40 })).toEqual({
      kind: "turn",
      step: -1,
    });
  });

  it("lets the page leave the deck after the last slide and before the first", () => {
    expect(chainAction({ ...base, index: 2, scrollY: 2000, delta: 100 })).toEqual({
      kind: "pass",
    });
    expect(chainAction({ ...base, index: 0, scrollY: 1000, delta: -100 })).toEqual({
      kind: "pass",
    });
  });

  it("ignores a deck the reader is not in", () => {
    expect(chainAction({ ...base, scrollY: 2600, delta: 100 })).toEqual({ kind: "pass" });
    expect(chainAction({ ...base, scrollY: 400, delta: -100 })).toEqual({ kind: "pass" });
  });
});

describe("wheelPixels", () => {
  it("normalises line and page deltas", () => {
    expect(wheelPixels(100, 0, 800)).toBe(100);
    expect(wheelPixels(3, 1, 800)).toBe(48);
    expect(wheelPixels(1, 2, 800)).toBe(800);
  });
});

describe("DeckScrollChain", () => {
  const heights = [1500, 600, 2000];
  let scrollY = 0;
  let now = 0;

  function fakeDeck(): OrbitDeck & { index: number } {
    const root = document.createElement("div");
    document.documentElement.style.scrollPaddingTop = "72px";
    document.body.append(root);
    const deck = {
      root,
      index: 0,
      get count() {
        return heights.length;
      },
      get activeIndex() {
        return this.index;
      },
      go(index: number) {
        this.index = index;
      },
    };
    vi.spyOn(root, "getBoundingClientRect").mockImplementation(
      () => ({ top: 1000 - scrollY, height: heights[deck.index] ?? 0 }) as DOMRect,
    );
    return deck as unknown as OrbitDeck & { index: number };
  }

  function wheel(deltaY: number, deltaX = 0): WheelEvent {
    const event = new WheelEvent("wheel", { deltaY, deltaX, bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    return event;
  }

  function key(name: string, target: EventTarget = document.body, shiftKey = false) {
    const event = new KeyboardEvent("keydown", {
      key: name,
      shiftKey,
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    return event;
  }

  function at(time: number): void {
    now = time;
  }

  let deck: OrbitDeck & { index: number };
  let chain: DeckScrollChain;

  beforeEach(() => {
    setBody("");
    scrollY = 0;
    now = 0;
    Object.defineProperty(window, "scrollY", { configurable: true, get: () => scrollY });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 10000,
    });
    vi.stubGlobal("scrollTo", (options: ScrollToOptions) => {
      scrollY = options.top ?? scrollY;
    });
    vi.spyOn(performance, "now").mockImplementation(() => now);
    deck = fakeDeck();
    chain = new DeckScrollChain(document.documentElement, { decks: [deck] }).mount();
  });

  afterEach(() => {
    chain.destroy();
    document.documentElement.style.scrollPaddingTop = "";
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.className = "";
  });

  it("walks the wheel through every slide before the page moves on", () => {
    scrollY = 1700;
    at(0);
    expect(wheel(100).defaultPrevented).toBe(true);
    expect(scrollY).toBe(1732);

    at(50);
    wheel(100);
    expect(deck.index).toBe(0);
    at(100);
    wheel(100);
    expect(deck.index).toBe(1);
    expect(scrollY).toBe(928);

    at(150);
    expect(wheel(100).defaultPrevented).toBe(true);
    expect(deck.index).toBe(1);

    at(1000);
    wheel(100);
    expect(deck.index).toBe(2);
    expect(scrollY).toBe(928);

    at(2000);
    expect(wheel(100).defaultPrevented).toBe(false);
  });

  it("turns back to the previous slide's end on the way up", () => {
    deck.index = 1;
    scrollY = 928;
    at(0);
    wheel(-100);
    expect(deck.index).toBe(0);
    expect(scrollY).toBe(1732);

    at(2000);
    expect(wheel(-100).defaultPrevented).toBe(false);
  });

  it("does the same with the scroll keys", () => {
    scrollY = 1732;
    expect(key("PageDown").defaultPrevented).toBe(true);
    expect(deck.index).toBe(1);
    key("ArrowDown");
    expect(deck.index).toBe(2);
    key(" ", document.body, true);
    expect(deck.index).toBe(1);
    key("ArrowUp");
    expect(deck.index).toBe(0);
    expect(scrollY).toBe(1732);
  });

  it("leaves focused controls, open layers and sideways gestures alone", () => {
    scrollY = 1732;
    const button = document.createElement("button");
    document.body.append(button);
    expect(key(" ", button).defaultPrevented).toBe(false);
    expect(key("ArrowDown", document.body).defaultPrevented).toBe(true);
    deck.index = 0;

    at(5000);
    expect(wheel(10, 80).defaultPrevented).toBe(false);

    document.body.classList.add("is-scroll-locked");
    expect(key("ArrowDown").defaultPrevented).toBe(false);
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(deck.index).toBe(0);
  });
});

describe("canScrollVertically", () => {
  it("finds an inner scroller that still has room", () => {
    setBody('<div id="box" style="overflow-y:auto"><p id="inner">x</p></div>');
    const box = document.getElementById("box") as HTMLElement;
    Object.defineProperty(box, "scrollHeight", { configurable: true, value: 500 });
    Object.defineProperty(box, "clientHeight", { configurable: true, value: 100 });
    const inner = document.getElementById("inner");
    expect(canScrollVertically(inner, 50)).toBe(true);
    expect(canScrollVertically(inner, -50)).toBe(false);
    expect(canScrollVertically(document.body, 50)).toBe(false);
  });
});
