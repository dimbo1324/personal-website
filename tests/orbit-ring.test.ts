import { describe, expect, it } from "vitest";
import {
  advanceRing,
  initialRingPosition,
  needleAngle,
  normalizeIndex,
  shortestSignedDelta,
  swipeStep,
  wheelStep,
} from "../src/scripts/site/features/orbit/ring";

describe("ring maths", () => {
  it("normalizes any index into the ring", () => {
    expect(normalizeIndex(3, 3)).toBe(0);
    expect(normalizeIndex(-1, 3)).toBe(2);
    expect(normalizeIndex(7, 3)).toBe(1);
    expect(normalizeIndex(5, 0)).toBe(0);
  });

  it("takes the shortest arc", () => {
    expect(shortestSignedDelta(2, 0, 3)).toBe(-1);
    expect(shortestSignedDelta(1, 0, 3)).toBe(1);
    expect(shortestSignedDelta(0, 2, 3)).toBe(1);
    expect(shortestSignedDelta(0, 0, 0)).toBe(0);
  });

  it("keeps the explicit direction across the wrap", () => {
    const start = advanceRing(initialRingPosition(0), 2, 3);
    expect(start).toMatchObject({ active: 2, previous: 0, direction: -1, turn: -1 });

    const wrapped = advanceRing(start, 3, 3, 1);
    expect(wrapped).toMatchObject({ active: 0, previous: 2, direction: 1, turn: 0 });
  });

  it("never spins the needle backwards on a forward wrap", () => {
    let position = initialRingPosition(0);
    for (let step = 0; step < 4; step += 1) {
      position = advanceRing(position, position.active + 1, 3, 1);
    }
    expect(position.active).toBe(1);
    expect(position.turn).toBe(4);
    expect(needleAngle(position, 3)).toBe(480);
  });

  it("returns the same position when nothing moves", () => {
    const position = initialRingPosition(1);
    expect(advanceRing(position, 1, 3)).toBe(position);
    expect(advanceRing(position, 0, 0)).toBe(position);
    expect(needleAngle(position, 0)).toBe(0);
  });
});

describe("gestures", () => {
  it("turns a dominant horizontal wheel into one step", () => {
    expect(wheelStep(40, 2)).toBe(1);
    expect(wheelStep(-40, 2)).toBe(-1);
    expect(wheelStep(10, 0)).toBe(0);
    expect(wheelStep(40, 35)).toBe(0);
  });

  it("reads a horizontal swipe, ignoring vertical drags", () => {
    expect(swipeStep(-80, 10)).toBe(1);
    expect(swipeStep(80, 10)).toBe(-1);
    expect(swipeStep(30, 0)).toBe(0);
    expect(swipeStep(80, 70)).toBe(0);
  });
});
