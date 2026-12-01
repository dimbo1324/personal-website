import { Component } from "../../core/component";
import { SafeStorage } from "../../core/storage";
import type { I18nService } from "../../i18n/service";
import type { ScrollService } from "../scroll/ScrollService";
import {
  IDLE_HIDE_MS,
  SCROLL_HIDE_MS,
  chromeLayout,
  pointerZone,
  scrollIntent,
} from "./chromePolicy";
import type { ChromeLayout } from "./chromePolicy";

interface AutoHideChromeOptions {
  readonly dock: HTMLElement | null;
  readonly pin: HTMLButtonElement | null;
  readonly scroll: ScrollService;
  readonly i18n: I18nService;
  readonly storage?: SafeStorage;
}

/**
 * Folds the header up and the dock down while the reader is reading, as the operator
 * console does: they come back near the screen edges, on a scroll upwards, when focus
 * enters them, and they stay while pinned. State lands on <html> as `data-header` and
 * `data-dock` (`shown` | `hidden`); CSS does the motion.
 */
export class AutoHideChrome extends Component<HTMLElement> {
  static readonly STORAGE_KEY = "chrome-pinned";

  readonly #dock: HTMLElement | null;
  readonly #pin: HTMLButtonElement | null;
  readonly #scroll: ScrollService;
  readonly #i18n: I18nService;
  readonly #storage: SafeStorage;
  #pinned: boolean;
  #concealed = false;
  #nearTop = false;
  #nearBottom = false;
  #y = 0;
  #timer: ReturnType<typeof setTimeout> | null = null;

  constructor(root: HTMLElement, { dock, pin, scroll, i18n, storage }: AutoHideChromeOptions) {
    super(root);
    this.#dock = dock;
    this.#pin = pin;
    this.#scroll = scroll;
    this.#i18n = i18n;
    this.#storage = storage ?? new SafeStorage("dp");
    this.#pinned = this.#storage.read(AutoHideChrome.STORAGE_KEY) === "true";
  }

  get pinned(): boolean {
    return this.#pinned;
  }

  get layout(): ChromeLayout {
    return chromeLayout({
      pinned: this.#pinned,
      concealed: this.#concealed,
      nearTop: this.#nearTop,
      nearBottom: this.#nearBottom,
      y: this.#y,
    });
  }

  override mount(): this {
    this.#y = this.#scroll.state.y;
    this.own(this.#scroll.subscribe(({ y }) => this.#onScroll(y)));
    this.on(window, "pointermove", (event) => this.#onPointer(event), { passive: true });
    this.on(document, "pointerleave", () => this.#onPointerGone());
    for (const bar of this.#bars()) {
      this.on(bar, "focusin", () => this.#reveal());
      this.on(bar, "focusout", () => this.#hideAfter(IDLE_HIDE_MS));
    }
    if (this.#pin) this.on(this.#pin, "click", () => this.setPinned(!this.#pinned));
    this.own(this.#i18n.subscribe(() => this.#renderPin()));
    this.#render();
    return super.mount();
  }

  setPinned(pinned: boolean): void {
    this.#pinned = pinned;
    this.#storage.write(AutoHideChrome.STORAGE_KEY, pinned);
    if (pinned) this.#reveal();
    else this.#hideAfter(IDLE_HIDE_MS);
    this.#render();
  }

  protected override onDestroy(): void {
    this.#clearTimer();
    delete document.documentElement.dataset.header;
    delete document.documentElement.dataset.dock;
  }

  #bars(): HTMLElement[] {
    return [this.root, this.#dock].filter((bar): bar is HTMLElement => bar !== null);
  }

  #onScroll(y: number): void {
    const previous = this.#y;
    this.#y = y;
    const intent = scrollIntent(y, previous);
    if (intent === "reveal") {
      this.#reveal();
      this.#hideAfter(IDLE_HIDE_MS);
    } else if (intent === "hide-soon") {
      this.#hideAfter(SCROLL_HIDE_MS);
    }
    this.#render();
  }

  #onPointer(event: PointerEvent): void {
    if (event.pointerType === "touch") return;
    const layout = this.layout;
    const zone = pointerZone(
      event.clientY,
      window.innerHeight,
      layout.header ? this.root.offsetHeight : 0,
      layout.dock ? (this.#dock?.offsetHeight ?? 0) : 0,
    );
    const wasNear = this.#nearTop || this.#nearBottom;
    this.#nearTop = zone.nearTop;
    this.#nearBottom = zone.nearBottom;
    const isNear = zone.nearTop || zone.nearBottom;
    if (isNear) this.#clearTimer();
    else if (wasNear) this.#hideAfter(IDLE_HIDE_MS);
    if (isNear !== wasNear) this.#render();
  }

  #onPointerGone(): void {
    if (!this.#nearTop && !this.#nearBottom) return;
    this.#nearTop = false;
    this.#nearBottom = false;
    this.#hideAfter(IDLE_HIDE_MS);
    this.#render();
  }

  #reveal(): void {
    this.#clearTimer();
    if (!this.#concealed) return;
    this.#concealed = false;
    this.#render();
  }

  #hideAfter(ms: number): void {
    if (this.#pinned) return;
    this.#clearTimer();
    this.#timer = setTimeout(() => {
      this.#timer = null;
      if (!this.#mayConceal()) return;
      this.#concealed = true;
      this.#render();
    }, ms);
  }

  #mayConceal(): boolean {
    if (this.#pinned || this.#nearTop || this.#nearBottom) return false;
    if (document.body.classList.contains("is-scroll-locked")) return false;
    const focused = document.activeElement;
    return !this.#bars().some((bar) => focused !== null && bar.contains(focused));
  }

  #clearTimer(): void {
    if (this.#timer === null) return;
    clearTimeout(this.#timer);
    this.#timer = null;
  }

  #render(): void {
    const { header, dock } = this.layout;
    const html = document.documentElement;
    html.dataset.header = header ? "shown" : "hidden";
    html.dataset.dock = dock ? "shown" : "hidden";
    this.#renderPin();
  }

  #renderPin(): void {
    if (!this.#pin) return;
    this.#pin.setAttribute("aria-pressed", String(this.#pinned));
    const label = this.#i18n.t(this.#pinned ? "dock.unpin" : "dock.pin");
    this.#pin.setAttribute("aria-label", label);
    this.#pin.title = label;
  }
}
