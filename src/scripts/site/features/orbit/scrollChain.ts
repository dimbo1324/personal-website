/** Tolerance, in px, for "the page sits exactly at a slide's start or end". */
export const CHAIN_EPSILON_PX = 2;

export interface SlideFrame {
  /** Document offset of the deck's top edge. */
  readonly deckTop: number;
  /** Height of the deck with its active slide. */
  readonly deckHeight: number;
  /** Line under the header where a slide starts (the page's scroll padding). */
  readonly topLine: number;
  readonly viewportHeight: number;
  /** Largest scroll offset the page allows. */
  readonly maxScroll: number;
}

export interface SlideBounds {
  /** Scroll offset that shows the slide's start under the header. */
  readonly startY: number;
  /** Scroll offset that shows the slide's end: its bottom at the screen bottom (or its start when the slide is short). */
  readonly endY: number;
}

export function slideBounds({
  deckTop,
  deckHeight,
  topLine,
  viewportHeight,
  maxScroll,
}: SlideFrame): SlideBounds {
  const start = Math.max(0, deckTop - topLine);
  const overflow = Math.max(0, deckHeight - (viewportHeight - topLine));
  const limit = Math.max(0, maxScroll);
  return { startY: Math.min(start, limit), endY: Math.min(start + overflow, limit) };
}

export type ChainAction =
  | { readonly kind: "pass" }
  | { readonly kind: "align"; readonly y: number }
  | { readonly kind: "turn"; readonly step: -1 | 1 };

export interface ChainInput extends SlideBounds {
  readonly scrollY: number;
  /** Requested vertical travel: positive is down. */
  readonly delta: number;
  readonly index: number;
  readonly count: number;
}

const PASS: ChainAction = Object.freeze({ kind: "pass" });

/**
 * Vertical reading through a deck: scrolling down stops at the end of the active slide and
 * then turns the deck to the next slide; scrolling up stops at the start of the slide and
 * then turns back. The first slide lets the page go up, the last one lets it go down.
 */
export function chainAction({
  scrollY,
  delta,
  startY,
  endY,
  index,
  count,
}: ChainInput): ChainAction {
  const eps = CHAIN_EPSILON_PX;
  if (delta > 0) {
    if (index >= count - 1 || scrollY > endY + eps) return PASS;
    if (Math.abs(scrollY - endY) <= eps) return { kind: "turn", step: 1 };
    return scrollY + delta > endY + eps ? { kind: "align", y: endY } : PASS;
  }
  if (delta < 0) {
    if (index <= 0 || scrollY < startY - eps) return PASS;
    if (Math.abs(scrollY - startY) <= eps) return { kind: "turn", step: -1 };
    return scrollY + delta < startY - eps ? { kind: "align", y: startY } : PASS;
  }
  return PASS;
}

/** Converts a wheel delta to pixels whatever its delta mode. */
export function wheelPixels(delta: number, deltaMode: number, pageHeight: number): number {
  if (deltaMode === 1) return delta * 16;
  if (deltaMode === 2) return delta * pageHeight;
  return delta;
}
