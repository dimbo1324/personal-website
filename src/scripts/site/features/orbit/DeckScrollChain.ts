import { Component } from "../../core/component";
import type { OrbitDeck } from "./OrbitDeck";
import { ARROW_OWNERS, canScrollVertically, isEditableTarget } from "./ring";
import { chainAction, slideBounds, wheelPixels } from "./scrollChain";
import type { ChainAction, SlideBounds } from "./scrollChain";

interface DeckScrollChainOptions {
  readonly decks: readonly OrbitDeck[];
}

interface Hit {
  readonly deck: OrbitDeck;
  readonly action: Exclude<ChainAction, { kind: "pass" }>;
}

/** Keys that scroll the page and how far, as a share of the viewport or in px. */
const KEY_TRAVEL: Readonly<Record<string, (viewport: number, shift: boolean) => number>> = {
  ArrowDown: () => 40,
  ArrowUp: () => -40,
  PageDown: (viewport) => viewport * 0.85,
  PageUp: (viewport) => -viewport * 0.85,
  " ": (viewport, shift) => (shift ? -1 : 1) * viewport * 0.85,
};

/** Space scrolls only when nothing interactive has focus. */
const SPACE_OWNERS = "a,button,input,select,textarea,summary,[role='button'],[role='tab']";

/**
 * Makes the vertical reading path run through every slide of a deck: the mouse wheel and
 * the scroll keys stop at the end of the active slide, then turn the deck to the next one and
 * show its start; going up, they stop at the start and turn back to the previous slide's end.
 * Only after the last slide (or before the first) does the page move on.
 */
export class DeckScrollChain extends Component<HTMLElement> {
  /** Wheel travel at a stop that pushes through to the next slide. */
  static readonly PUSH_PX = 140;
  /** A pause this long between wheel events starts a new gesture. */
  static readonly GESTURE_GAP_MS = 220;
  /** After a turn the rest of the gesture (trackpad momentum) is absorbed, at most this long. */
  static readonly SETTLE_MS = 1200;

  readonly #decks: readonly OrbitDeck[];
  #lastWheelAt = Number.NEGATIVE_INFINITY;
  #settleUntil = Number.NEGATIVE_INFINITY;
  #push = 0;

  constructor(root: HTMLElement, { decks }: DeckScrollChainOptions) {
    super(root);
    this.#decks = decks.filter((deck) => deck.count > 1);
  }

  override mount(): this {
    this.on(window, "wheel", (event) => this.#onWheel(event), { passive: false });
    this.on(document, "keydown", (event) => this.#onKey(event));
    return super.mount();
  }

  #onWheel(event: WheelEvent): void {
    if (event.defaultPrevented || event.ctrlKey || this.#blocked()) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const delta = wheelPixels(event.deltaY, event.deltaMode, window.innerHeight);
    if (delta === 0 || canScrollVertically(event.target, delta)) return;

    const now = performance.now();
    const newGesture = now - this.#lastWheelAt > DeckScrollChain.GESTURE_GAP_MS;
    this.#lastWheelAt = now;
    if (!newGesture && now < this.#settleUntil) {
      event.preventDefault();
      return;
    }

    const hit = this.#find(delta);
    if (!hit) {
      this.#push = 0;
      return;
    }
    event.preventDefault();
    if (hit.action.kind === "align") {
      this.#push = 0;
      this.#scrollTo(hit.action.y);
      return;
    }
    this.#push = newGesture ? Number.POSITIVE_INFINITY : this.#push + Math.abs(delta);
    if (this.#push < DeckScrollChain.PUSH_PX) return;
    this.#push = 0;
    this.#settleUntil = now + DeckScrollChain.SETTLE_MS;
    this.#turn(hit.deck, hit.action.step);
  }

  #onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.#blocked() || isEditableTarget(event.target)) return;
    const travel = KEY_TRAVEL[event.key];
    if (!travel) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(ARROW_OWNERS)) return;
    if (event.key === " " && target?.closest(SPACE_OWNERS)) return;

    const hit = this.#find(travel(window.innerHeight, event.shiftKey));
    if (!hit) return;
    event.preventDefault();
    if (hit.action.kind === "align") this.#scrollTo(hit.action.y);
    else this.#turn(hit.deck, hit.action.step);
  }

  #blocked(): boolean {
    return document.body.classList.contains("is-scroll-locked");
  }

  #find(delta: number): Hit | null {
    const scrollY = window.scrollY;
    for (const deck of this.#decks) {
      const action = chainAction({
        ...this.#bounds(deck),
        scrollY,
        delta,
        index: deck.activeIndex,
        count: deck.count,
      });
      if (action.kind !== "pass") return { deck, action };
    }
    return null;
  }

  #bounds(deck: OrbitDeck): SlideBounds {
    const rect = deck.root.getBoundingClientRect();
    // The same line in-page links land on: the page's scroll padding under the header.
    const topLine =
      Number.parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return slideBounds({
      deckTop: rect.top + window.scrollY,
      deckHeight: rect.height,
      topLine,
      viewportHeight: window.innerHeight,
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
    });
  }

  #turn(deck: OrbitDeck, step: -1 | 1): void {
    deck.go(deck.activeIndex + step, { step, user: false });
    const { startY, endY } = this.#bounds(deck);
    this.#scrollTo(step > 0 ? startY : endY);
  }

  #scrollTo(y: number): void {
    window.scrollTo({ top: y, behavior: "instant" });
  }
}
