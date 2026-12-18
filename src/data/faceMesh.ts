/**
 * The mesh head of the terminal app, in a 200 × 250 box: landmark dots joined like a
 * constellation. Points with a `smile` position move there as the smile grows; the rest
 * stay put. No real face is drawn anywhere on the site.
 */

export type Point = readonly [number, number];

export interface Landmark {
  readonly at: Point;
  readonly smile?: Point;
  /** Brighter, larger dot: eyes, nose tip, chin, mouth centre. */
  readonly key?: boolean;
}

export const HEAD = { cx: 100, cy: 108, rx: 58, ry: 76 } as const;

export const LANDMARKS: Readonly<Record<string, Landmark>> = {
  f1: { at: [100, 40] },
  f2: { at: [76, 46] },
  f3: { at: [124, 46] },
  t1: { at: [52, 70] },
  t2: { at: [148, 70] },
  bl1: { at: [68, 82] },
  bl2: { at: [77, 77] },
  bl3: { at: [87, 77] },
  bl4: { at: [94, 81] },
  br1: { at: [132, 82] },
  br2: { at: [123, 77] },
  br3: { at: [113, 77] },
  br4: { at: [106, 81] },
  el: { at: [80, 95], key: true },
  elo: { at: [70, 96] },
  eli: { at: [90, 96] },
  er: { at: [120, 95], key: true },
  ero: { at: [130, 96] },
  eri: { at: [110, 96] },
  n1: { at: [100, 98] },
  n2: { at: [100, 111] },
  n3: { at: [100, 124], key: true },
  nl: { at: [91, 128] },
  nr: { at: [109, 128] },
  ml: { at: [84, 150], smile: [79, 141] },
  mlm: { at: [92, 151], smile: [89, 149.5] },
  mc: { at: [100, 151.5], smile: [100, 154.5], key: true },
  mrm: { at: [108, 151], smile: [111, 149.5] },
  mr: { at: [116, 150], smile: [121, 141] },
  c1: { at: [100, 168] },
  j1: { at: [43, 100] },
  j2: { at: [46, 124] },
  j3: { at: [54, 146] },
  j4: { at: [68, 164] },
  j5: { at: [84, 177] },
  j6: { at: [100, 183], key: true },
  j7: { at: [116, 177] },
  j8: { at: [132, 164] },
  j9: { at: [146, 146] },
  j10: { at: [154, 124] },
  j11: { at: [157, 100] },
};

export const LINKS: ReadonlyArray<readonly [string, string]> = [
  ["bl1", "bl2"],
  ["bl2", "bl3"],
  ["bl3", "bl4"],
  ["br1", "br2"],
  ["br2", "br3"],
  ["br3", "br4"],
  ["elo", "el"],
  ["el", "eli"],
  ["ero", "er"],
  ["er", "eri"],
  ["bl3", "el"],
  ["br3", "er"],
  ["eli", "n1"],
  ["eri", "n1"],
  ["n1", "n2"],
  ["n2", "n3"],
  ["n3", "nl"],
  ["n3", "nr"],
  ["nl", "ml"],
  ["nr", "mr"],
  ["ml", "mlm"],
  ["mlm", "mc"],
  ["mc", "mrm"],
  ["mrm", "mr"],
  ["mc", "c1"],
  ["c1", "j6"],
  ["j1", "j2"],
  ["j2", "j3"],
  ["j3", "j4"],
  ["j4", "j5"],
  ["j5", "j6"],
  ["j6", "j7"],
  ["j7", "j8"],
  ["j8", "j9"],
  ["j9", "j10"],
  ["j10", "j11"],
  ["t1", "bl1"],
  ["t2", "br1"],
  ["t1", "j1"],
  ["t2", "j11"],
  ["f2", "f1"],
  ["f1", "f3"],
  ["f2", "t1"],
  ["f3", "t2"],
  ["f2", "bl2"],
  ["f3", "br2"],
  ["j3", "ml"],
  ["j9", "mr"],
  ["j2", "elo"],
  ["j10", "ero"],
];
