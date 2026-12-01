import { Component } from "../../core/component";
import { lockScroll, unlockScroll } from "../../core/scroll-lock";

interface SectionMapOptions {
  readonly openers: readonly HTMLElement[];
  readonly current: () => string;
  readonly onSelect: (id: string) => void;
}

/**
 * The section map: a modal overview of every section, opened from the dock or with `M`.
 * Picking a card closes the map and hands the section id to `onSelect`.
 */
export class SectionMap extends Component<HTMLElement> {
  readonly #openers: readonly HTMLElement[];
  readonly #current: () => string;
  readonly #onSelect: (id: string) => void;
  readonly #items: HTMLButtonElement[];
  #returnFocus: HTMLElement | null = null;

  constructor(root: HTMLElement, { openers, current, onSelect }: SectionMapOptions) {
    super(root);
    this.#openers = openers;
    this.#current = current;
    this.#onSelect = onSelect;
    this.#items = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-map-target]"));
  }

  get isOpen(): boolean {
    return this.root.classList.contains("is-open");
  }

  override mount(): this {
    for (const opener of this.#openers) this.on(opener, "click", () => this.open());
    for (const item of this.#items) {
      this.on(item, "click", () => {
        const id = item.dataset.mapTarget ?? "";
        this.close({ restoreFocus: false });
        if (id) this.#onSelect(id);
      });
    }
    for (const closer of Array.from(this.root.querySelectorAll<HTMLElement>("[data-map-close]"))) {
      this.on(closer, "click", () => this.close());
    }
    this.on(this.root, "keydown", (event) => this.#onKey(event));
    return super.mount();
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  open(): void {
    if (this.isOpen) return;
    this.#returnFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const current = this.#current();
    for (const item of this.#items) {
      if (item.dataset.mapTarget === current) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    }
    this.root.hidden = false;
    this.root.classList.add("is-open");
    this.root.setAttribute("aria-hidden", "false");
    for (const opener of this.#openers) opener.setAttribute("aria-expanded", "true");
    lockScroll();
    const target = this.#items.find((item) => item.dataset.mapTarget === current) ?? this.#items[0];
    target?.focus();
  }

  close({ restoreFocus = true }: { restoreFocus?: boolean } = {}): void {
    if (!this.isOpen) return;
    this.root.classList.remove("is-open");
    this.root.setAttribute("aria-hidden", "true");
    this.root.hidden = true;
    for (const opener of this.#openers) opener.setAttribute("aria-expanded", "false");
    unlockScroll();
    if (restoreFocus) this.#returnFocus?.focus();
    this.#returnFocus = null;
  }

  #onKey(event: KeyboardEvent): void {
    if (event.key === "Escape" || event.key === "m" || event.key === "M") {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      this.root.querySelectorAll<HTMLElement>("button:not([disabled]), [href]"),
    );
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
