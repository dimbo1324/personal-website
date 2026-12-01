export type RingDirection = -1 | 1;

export interface RingPosition {
  readonly active: number;
  readonly previous: number | null;
  readonly direction: RingDirection;
  readonly turn: number;
}

export const WHEEL_MIN_DELTA = 24;

/** Elements that own the arrow keys themselves: the page must not steal them. */
export const ARROW_OWNERS =
  "[role='dialog'],[role='slider'],[role='listbox'],[role='tablist'],[role='menu'],[role='grid'],[role='radiogroup']";
export const SWIPE_MIN_PX = 56;

export function normalizeIndex(value: number, count: number): number {
  if (count <= 0) return 0;
  return ((Math.round(value) % count) + count) % count;
}

export function shortestSignedDelta(target: number, current: number, count: number): number {
  if (count <= 0) return 0;
  let diff = (((target - current) % count) + count) % count;
  if (diff > count / 2) diff -= count;
  return diff;
}

export function initialRingPosition(active = 0): RingPosition {
  return { active, previous: null, direction: 1, turn: active };
}

/**
 * Moves the ring to `target`. An explicit step (arrows, wings, swipes) fixes the direction
 * even across the wrap from the last slide to the first; without it the shortest arc
 * decides. `turn` is unbounded, so the compass needle never spins backwards on a wrap.
 */
export function advanceRing(
  position: RingPosition,
  target: number,
  count: number,
  explicitStep?: number,
): RingPosition {
  const next = normalizeIndex(target, count);
  if (count <= 0 || next === position.active) return position;
  const delta =
    explicitStep !== undefined && explicitStep !== 0
      ? explicitStep
      : shortestSignedDelta(next, position.active, count);
  return {
    active: next,
    previous: position.active,
    direction: delta < 0 ? -1 : 1,
    turn: position.turn + delta,
  };
}

/** Needle angle in degrees for a ring of `count` stops. */
export function needleAngle(position: RingPosition, count: number): number {
  return count > 0 ? (position.turn / count) * 360 : 0;
}

/** A dominant horizontal wheel or trackpad gesture becomes one step, anything else none. */
export function wheelStep(deltaX: number, deltaY: number): -1 | 0 | 1 {
  const absX = Math.abs(deltaX);
  if (absX < WHEEL_MIN_DELTA || absX <= Math.abs(deltaY) * 1.5) return 0;
  return deltaX > 0 ? 1 : -1;
}

/** A horizontal touch swipe: dragging the content left reveals the next slide. */
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) <= Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable === true
  );
}

/** True when an element under the pointer can still scroll sideways in that direction. */
export function canScrollHorizontally(target: EventTarget | null, deltaX: number): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node) {
    if (node.scrollWidth > node.clientWidth + 1) {
      const { overflowX } = window.getComputedStyle(node);
      if (overflowX === "auto" || overflowX === "scroll") {
        const canRight = deltaX > 0 && node.scrollLeft + node.clientWidth < node.scrollWidth - 1;
        const canLeft = deltaX < 0 && node.scrollLeft > 1;
        if (canRight || canLeft) return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/** True when an element under the pointer can still scroll vertically in that direction. */
export function canScrollVertically(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.scrollHeight > node.clientHeight + 1) {
      const { overflowY } = window.getComputedStyle(node);
      if (overflowY === "auto" || overflowY === "scroll") {
        const canDown = deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
        const canUp = deltaY < 0 && node.scrollTop > 1;
        if (canDown || canUp) return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}
