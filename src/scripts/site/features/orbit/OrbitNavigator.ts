import { Component } from "../../core/component";
import { motion } from "../../core/motion";
import type { OrbitDeck } from "./OrbitDeck";
import { isEditableTarget } from "./ring";

interface OrbitNavigatorOptions {
  readonly decks: readonly OrbitDeck[];
  readonly onReveal?: (id: string) => void;
  readonly onMapKey?: () => void;
}

/** Elements that own the arrow keys themselves: the page must not steal them. */
const ARROW_OWNERS =
  "[role='dialog'],[role='slider'],[role='listbox'],[role='tablist'],[role='menu'],[role='grid'],[role='radiogroup']";

/**
 * Page-level glue for the orbital decks: in-page links and the URL hash open the slide
 * that holds their target, ← / → turn the deck under the reader's eyes, and `M` asks
 * for the section map.
 */
export class OrbitNavigator extends Component<HTMLElement> {
  readonly #decks: readonly OrbitDeck[];
  readonly #onReveal: ((id: string) => void) | undefined;
  readonly #onMapKey: (() => void) | undefined;

  constructor(root: HTMLElement, { decks, onReveal, onMapKey }: OrbitNavigatorOptions) {
    super(root);
    this.#decks = decks;
    this.#onReveal = onReveal;
    this.#onMapKey = onMapKey;
  }

  override mount(): this {
    this.on(document, "click", (event) => this.#onClick(event));
    this.on(document, "keydown", (event) => this.#onKey(event));
    this.on(window, "hashchange", () => this.reveal(window.location.hash.slice(1)));
    const initial = window.location.hash.slice(1);
    if (initial && this.#deckHolding(initial)) {
      requestAnimationFrame(() => this.reveal(initial, { smooth: false }));
    }
    return super.mount();
  }

  /**
   * Shows the element with `id`, turning its deck first when it sits in a hidden slide.
   * Returns false when no such element exists.
   */
  reveal(id: string, { smooth = true }: { smooth?: boolean } = {}): boolean {
    if (!id) return false;
    const element = document.getElementById(id);
    if (!element) return false;
    const found = this.#deckHolding(id);
    let anchor: HTMLElement = element;
    if (found) {
      found.deck.go(found.index, { user: false });
      if (found.deck.activeId === id) anchor = found.deck.root;
    }
    anchor.scrollIntoView({
      block: "start",
      behavior: smooth && !motion.reduced ? "smooth" : "auto",
    });
    this.#onReveal?.(found ? found.deck.activeId : id);
    return true;
  }

  /** The deck the reader is looking at: the one holding focus, else the one at mid-screen. */
  deckInView(): OrbitDeck | null {
    const focused = document.activeElement;
    if (focused && focused !== document.body) {
      const holder = this.#decks.find((deck) => deck.root.contains(focused));
      if (holder) return holder;
    }
    const middle = window.innerHeight / 2;
    return (
      this.#decks.find((deck) => {
        const rect = deck.root.getBoundingClientRect();
        return rect.top <= middle && rect.bottom >= middle;
      }) ?? null
    );
  }

  #deckHolding(id: string): { deck: OrbitDeck; index: number } | null {
    const element = document.getElementById(id);
    if (!element) return null;
    for (const deck of this.#decks) {
      const index = deck.slideOf(element);
      if (index >= 0) return { deck, index };
    }
    return null;
  }

  #onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
    const id = link?.getAttribute("href")?.slice(1) ?? "";
    if (!id || !this.#deckHolding(id)) return;
    event.preventDefault();
    requestAnimationFrame(() => {
      this.reveal(id);
      history.replaceState(null, "", `#${id}`);
    });
  }

  #onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isEditableTarget(event.target)) return;
    if (document.body.classList.contains("is-scroll-locked")) return;
    const owner = event.target instanceof Element ? event.target.closest(ARROW_OWNERS) : null;
    if (owner) return;

    if (event.key === "m" || event.key === "M") {
      if (!this.#onMapKey) return;
      event.preventDefault();
      this.#onMapKey();
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const deck = this.deckInView();
    if (!deck) return;
    event.preventDefault();
    deck.step(event.key === "ArrowRight" ? 1 : -1);
  }
}
