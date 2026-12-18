import { lerp } from "../core/math";

interface MorphTarget {
  readonly element: SVGElement;
  readonly attrs: readonly string[];
  readonly neutral: readonly number[];
  readonly smile: readonly number[];
}

const parse = (value: string | undefined): number[] =>
  (value ?? "").split(",").map((part) => Number(part));

/** Collects the dots and links of a FaceMesh that move with the smile. */
export function collectMorphTargets(root: ParentNode): MorphTarget[] {
  const targets: MorphTarget[] = [];
  for (const element of root.querySelectorAll<SVGElement>("[data-morph]")) {
    targets.push({
      element,
      attrs: (element.dataset.morph ?? "").split(","),
      neutral: parse(element.dataset.n),
      smile: parse(element.dataset.s),
    });
  }
  return targets;
}

/** 0 is a calm face, 1 a full smile. */
export function applySmile(targets: readonly MorphTarget[], amount: number): void {
  for (const target of targets) {
    target.attrs.forEach((attr, index) => {
      const value = lerp(target.neutral[index] ?? 0, target.smile[index] ?? 0, amount);
      target.element.setAttribute(attr, value.toFixed(2));
    });
  }
}
