import { Component } from "../../core/component";
import { motion } from "../../core/motion";
import {
  advanceRing,
  canScrollHorizontally,
  initialRingPosition,
  needleAngle,
  normalizeIndex,
  swipeStep,
  wheelStep,
} from "./ring";
import type { RingPosition } from "./ring";

export interface DeckChange {
  readonly id: string;
  readonly index: number;
  readonly user: boolean;
}

interface GoOptions {
  readonly step?: number;
  readonly user?: boolean;
}

type DeckListener = (change: DeckChange) => void;

/**
 * A horizontal ring of sections inside the vertical page. The sections stay in the
 * markup in reading order; once mounted only the active one is laid out and the others
 * are hidden and inert. Tabs, wings, arrow keys, horizontal wheel gestures and touch
 * swipes all move the ring, wrapping from the last slide to the first.
 */
export class OrbitDeck extends Component<HTMLElement> {
  static readonly WHEEL_COOLDOWN_MS = 450;
  static readonly LEAVE_FALLBACK_MS = 700;
  static readonly REVEAL_SELECTOR = ".reveal";

  readonly #tabs: HTMLButtonElement[];
  readonly #slides: HTMLElement[];
  readonly #ticks: SVGElement[];
  readonly #needle: SVGElement | null;
  readonly #wings: HTMLButtonElement[];
  readonly #listeners = new Set<DeckListener>();
  #position: RingPosition = initialRingPosition(0);
  #wheelLockedAt = Number.NEGATIVE_INFINITY;
  #touchStart: { x: number; y: number } | null = null;
  #leaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(root: HTMLElement) {
    super(root);
    this.#tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-deck-tab]"));
    this.#slides = this.#tabs.map((tab) => {
      const id = tab.getAttribute("aria-controls") ?? "";
      const slide = document.getElementById(id);
      if (!slide || !root.contains(slide)) {
        throw new Error(`OrbitDeck: tab "${id}" has no slide inside the deck`);
      }
      return slide;
    });
    this.#ticks = Array.from(root.querySelectorAll<SVGElement>("[data-deck-tick]"));
    this.#needle = root.querySelector<SVGElement>("[data-deck-needle]");
    this.#wings = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-deck-step]"));
  }

  get name(): string {
    return this.root.dataset.deck ?? this.root.id;
  }

  get count(): number {
    return this.#slides.length;
  }

  get activeIndex(): number {
    return this.#position.active;
  }

  get activeId(): string {
    return this.#slides[this.#position.active]?.id ?? "";
  }

  get position(): RingPosition {
    return this.#position;
  }

  /** Index of the slide that contains `element`, or -1. */
  slideOf(element: Element): number {
    return this.#slides.findIndex((slide) => slide === element || slide.contains(element));
  }

  onChange(listener: DeckListener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  override mount(): this {
    this.#slides.forEach((slide, index) => {
      slide.setAttribute("role", "tabpanel");
      slide.dataset.deckSlide = String(index);
      const tab = this.#tabs[index];
      if (tab?.id) slide.setAttribute("aria-labelledby", tab.id);
    });
    this.#tabs.forEach((tab, index) => {
      this.on(tab, "click", () => this.go(index));
      this.on(tab, "keydown", (event) => this.#onTabKey(event, index));
    });
    for (const wing of this.#wings) {
      const step = Number(wing.dataset.deckStep) < 0 ? -1 : 1;
      this.on(wing, "click", () => this.step(step));
      this.on(wing, "pointerenter", () => this.#describeWing(wing, step));
      this.on(wing, "focus", () => this.#describeWing(wing, step));
    }
    this.on(this.root, "wheel", (event) => this.#onWheel(event), { passive: true });
    this.on(this.root, "touchstart", (event) => this.#onTouchStart(event), { passive: true });
    this.on(this.root, "touchend", (event) => this.#onTouchEnd(event), { passive: true });
    this.root.classList.add("is-ready");
    this.#render(false);
    return super.mount();
  }

  step(delta: number, user = true): void {
    if (delta === 0) return;
    this.go(this.#position.active + delta, { step: delta, user });
  }

  go(index: number, { step, user = true }: GoOptions = {}): void {
    const next = advanceRing(this.#position, index, this.count, step);
    if (next === this.#position) return;
    this.#finishLeave();
    this.#position = next;
    this.#render(true);
    if (user) this.#keepInView();
    const change: DeckChange = { id: this.activeId, index: next.active, user };
    for (const listener of this.#listeners) listener(change);
  }

  protected override onDestroy(): void {
    this.#finishLeave();
    this.#listeners.clear();
  }

  #render(animate: boolean): void {
    const { active, previous, direction } = this.#position;
    const leaving = animate ? previous : null;
    this.#slides.forEach((slide, index) => {
      const isActive = index === active;
      const isLeaving = index === leaving;
      slide.hidden = !isActive && !isLeaving;
      slide.inert = !isActive;
      slide.classList.toggle("is-active", isActive);
      slide.classList.toggle("is-leaving", isLeaving);
      if (isActive) slide.removeAttribute("aria-hidden");
      else slide.setAttribute("aria-hidden", "true");
      slide.classList.remove(
        "ring-enter-from-right",
        "ring-enter-from-left",
        "ring-leave-to-left",
        "ring-leave-to-right",
      );
      if (leaving === null) return;
      if (isActive) {
        slide.classList.add(direction > 0 ? "ring-enter-from-right" : "ring-enter-from-left");
        // The slide-in is the motion; the scroll reveal must not replay on top of it.
        for (const block of Array.from(slide.querySelectorAll(OrbitDeck.REVEAL_SELECTOR))) {
          block.classList.add("is-inview");
        }
      } else if (isLeaving) {
        slide.classList.add(direction > 0 ? "ring-leave-to-left" : "ring-leave-to-right");
      }
    });

    this.#tabs.forEach((tab, index) => {
      const isActive = index === active;
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      tab.classList.toggle("is-active", isActive);
    });
    this.#ticks.forEach((tick, index) => tick.classList.toggle("is-active", index === active));
    if (this.#needle) {
      this.#needle.style.transform = `rotate(${needleAngle(this.#position, this.count)}deg)`;
    }
    this.root.dataset.active = this.activeId;

    if (leaving !== null) this.#scheduleLeave(leaving);
  }

  #scheduleLeave(index: number): void {
    const slide = this.#slides[index];
    if (!slide) return;
    const done = (event?: AnimationEvent) => {
      if (event && event.target !== slide) return;
      this.#finishLeave();
    };
    slide.addEventListener("animationend", done, { once: true, signal: this.signal });
    this.#leaveTimer = setTimeout(() => this.#finishLeave(), OrbitDeck.LEAVE_FALLBACK_MS);
  }

  #finishLeave(): void {
    if (this.#leaveTimer !== null) {
      clearTimeout(this.#leaveTimer);
      this.#leaveTimer = null;
    }
    this.#slides.forEach((slide, index) => {
      if (!slide.classList.contains("is-leaving")) return;
      slide.classList.remove("is-leaving", "ring-leave-to-left", "ring-leave-to-right");
      slide.hidden = index !== this.#position.active;
    });
  }

  #onTabKey(event: KeyboardEvent, index: number): void {
    const keys: Readonly<Record<string, number>> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: this.count - 1,
    };
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : undefined;
    this.go(target, step === undefined ? {} : { step });
    this.#tabs[normalizeIndex(target, this.count)]?.focus();
  }

  #onWheel(event: WheelEvent): void {
    const step = wheelStep(event.deltaX, event.deltaY);
    if (step === 0 || canScrollHorizontally(event.target, event.deltaX)) return;
    const now = performance.now();
    if (now - this.#wheelLockedAt < OrbitDeck.WHEEL_COOLDOWN_MS) return;
    this.#wheelLockedAt = now;
    this.step(step);
  }

  #onTouchStart(event: TouchEvent): void {
    const touch = event.touches[0];
    this.#touchStart =
      event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
  }

  #onTouchEnd(event: TouchEvent): void {
    const start = this.#touchStart;
    this.#touchStart = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    if (canScrollHorizontally(event.target, start.x - touch.clientX)) return;
    const step = swipeStep(touch.clientX - start.x, touch.clientY - start.y);
    if (step !== 0) this.step(step);
  }

  #describeWing(wing: HTMLButtonElement, step: number): void {
    const target = this.#tabs[normalizeIndex(this.#position.active + step, this.count)];
    const label = wing.getAttribute("aria-label") ?? "";
    const name = target?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    wing.title = name ? `${label}: ${name}` : label;
  }

  #keepInView(): void {
    if (this.root.getBoundingClientRect().top >= 0) return;
    this.root.scrollIntoView({
      block: "start",
      behavior: motion.reduced ? "auto" : "smooth",
    });
  }
}
