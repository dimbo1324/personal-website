import { Component } from "../../core/component";
import type { Store } from "../../core/store";
import type { AppState } from "../../app/state";

/**
 * The dock's "you are here" line: shows the index and the (already translated) title of
 * the active section. Every title is pre-rendered; only one is visible at a time.
 */
export class DockLabel extends Component<HTMLElement> {
  readonly #store: Store<AppState>;
  readonly #entries: HTMLElement[];
  readonly #index: HTMLElement | null;

  constructor(root: HTMLElement, store: Store<AppState>) {
    super(root);
    this.#store = store;
    this.#entries = Array.from(root.querySelectorAll<HTMLElement>("[data-dock-section]"));
    this.#index = root.querySelector<HTMLElement>("[data-dock-index]");
  }

  override mount(): this {
    this.own(this.#store.subscribe("activeSection", (id) => this.#render(id)));
    return super.mount();
  }

  #render(id: string): void {
    const active =
      this.#entries.find((entry) => entry.dataset.dockSection === id) ?? this.#entries[0];
    for (const entry of this.#entries) entry.hidden = entry !== active;
    if (this.#index && active) this.#index.textContent = active.dataset.dockIndex ?? "";
  }
}
