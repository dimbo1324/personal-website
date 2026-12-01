/** Pointer distance from a screen edge (on top of the bar's own height) that reveals it. */
export const EDGE_REVEAL_PX = 28;
/** Quiet time after which an unpinned chrome folds away. */
export const IDLE_HIDE_MS = 2200;
/** Delay before folding while the reader scrolls down. */
export const SCROLL_HIDE_MS = 700;
/** Above this offset the header always stays. */
export const TOP_ZONE_PX = 140;
/** Below this offset the dock may appear. */
export const DOCK_AFTER_PX = 360;
/** Upward travel that counts as "looking for the controls". */
export const SCROLL_UP_REVEAL_PX = 6;

export interface PointerZone {
  readonly nearTop: boolean;
  readonly nearBottom: boolean;
}

export interface ChromeInput extends PointerZone {
  readonly pinned: boolean;
  readonly concealed: boolean;
  readonly y: number;
}

export interface ChromeLayout {
  readonly header: boolean;
  readonly dock: boolean;
}

export function pointerZone(
  pointerY: number,
  viewportHeight: number,
  headerPx: number,
  dockPx: number,
  edgePx: number = EDGE_REVEAL_PX,
): PointerZone {
  return {
    nearTop: pointerY <= edgePx + headerPx,
    nearBottom: pointerY >= viewportHeight - edgePx - dockPx,
  };
}

/** Which bars are on screen. The dock never covers the first screen. */
export function chromeLayout({
  pinned,
  concealed,
  nearTop,
  nearBottom,
  y,
}: ChromeInput): ChromeLayout {
  const open = pinned || !concealed;
  return {
    header: open || nearTop || y < TOP_ZONE_PX,
    dock: y >= DOCK_AFTER_PX && (open || nearBottom),
  };
}

export type ScrollIntent = "reveal" | "hide-soon" | "idle";

/** What a scroll movement asks of the chrome. */
export function scrollIntent(y: number, previousY: number): ScrollIntent {
  if (y < TOP_ZONE_PX) return "reveal";
  const delta = y - previousY;
  if (delta <= -SCROLL_UP_REVEAL_PX) return "reveal";
  if (delta > 0) return "hide-soon";
  return "idle";
}
