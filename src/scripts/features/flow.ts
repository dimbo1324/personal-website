import { mountAll, wait } from "../core/dom";
import { watchInView } from "../core/loop";
import { prefersReducedMotion } from "../core/motion";

/**
 * An animated system diagram. Nodes are ordinary HTML laid out by CSS grid; this script
 * draws the wires between them in an SVG overlay (re-routed on every resize, so the same
 * diagram works on a phone and on a wide screen) and sends packets along them, step by
 * step, in sync with a list of captions.
 *
 * Markup: [data-flow] with data-edges='[{"from":"a","to":"b","fan":true,"label":"…"}]',
 * nodes [data-node="a"], an <svg data-wires>, and steps [data-step] with
 * data-waves="a-b,a-c|c-d" (waves run one after another, edges in a wave together) and
 * data-marks="node:state node:state" (set on the node when the step lands).
 */

interface EdgeSpec {
  readonly from: string;
  readonly to: string;
  readonly fan?: boolean;
  readonly label?: string;
}

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly cx: number;
  readonly cy: number;
}

type Point = readonly [number, number];

const SVG = "http://www.w3.org/2000/svg";

function boxOf(element: Element, origin: DOMRect): Box {
  const rect = element.getBoundingClientRect();
  const left = rect.left - origin.left;
  const top = rect.top - origin.top;
  return {
    left,
    top,
    right: left + rect.width,
    bottom: top + rect.height,
    cx: left + rect.width / 2,
    cy: top + rect.height / 2,
  };
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/** Orthogonal route from a to b: right-hand neighbours, nodes below, or a spine. */
function route(a: Box, b: Box, fan: boolean): Point[] {
  if (b.left >= a.right - 1) {
    const sy = fan ? a.cy : clamp(b.cy, a.top + 12, a.bottom - 12);
    const ty = b.cy;
    if (Math.abs(sy - ty) < 1) return [[a.right, sy], [b.left, ty]];
    const mx = a.right + Math.max(12, (b.left - a.right) / 2);
    return [[a.right, sy], [mx, sy], [mx, ty], [b.left, ty]];
  }
  if (b.top >= a.bottom - 1) {
    if (!fan && b.cx > a.left + 10 && b.cx < a.right - 10) return [[b.cx, a.bottom], [b.cx, b.top]];
    const x = clamp(b.left - 16, a.left + 14, a.right - 14);
    if (x >= b.left - 2) return [[clamp(b.cx, a.left + 10, a.right - 10), a.bottom], [clamp(b.cx, a.left + 10, a.right - 10), b.top]];
    return [[x, a.bottom], [x, b.cy], [b.left, b.cy]];
  }
  if (a.left >= b.right - 1) {
    const sy = clamp(b.cy, a.top + 12, a.bottom - 12);
    const mx = b.right + (a.left - b.right) / 2;
    return [[a.left, sy], [mx, sy], [mx, b.cy], [b.right, b.cy]];
  }
  return [[a.cx, a.cy], [b.cx, b.cy]];
}

/** Turns a polyline into a path with rounded corners. */
function roundedPath(points: readonly Point[], radius = 12): string {
  const first = points[0];
  if (!first) return "";
  let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let index = 1; index < points.length; index += 1) {
    const current = points[index];
    const previous = points[index - 1];
    const next = points[index + 1];
    if (!current || !previous) continue;
    if (!next) {
      d += ` L${current[0].toFixed(1)} ${current[1].toFixed(1)}`;
      continue;
    }
    const inLength = Math.hypot(current[0] - previous[0], current[1] - previous[1]);
    const outLength = Math.hypot(next[0] - current[0], next[1] - current[1]);
    const r = Math.min(radius, inLength / 2, outLength / 2);
    const ax = current[0] - ((current[0] - previous[0]) / (inLength || 1)) * r;
    const ay = current[1] - ((current[1] - previous[1]) / (inLength || 1)) * r;
    const bx = current[0] + ((next[0] - current[0]) / (outLength || 1)) * r;
    const by = current[1] + ((next[1] - current[1]) / (outLength || 1)) * r;
    d += ` L${ax.toFixed(1)} ${ay.toFixed(1)} Q${current[0].toFixed(1)} ${current[1].toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  return d;
}

class FlowDiagram {
  readonly #root: HTMLElement;
  /** The positioned box the wires and labels are drawn in: the SVG's parent. */
  readonly #canvas: HTMLElement;
  readonly #svg: SVGSVGElement;
  readonly #edges: EdgeSpec[];
  readonly #nodes = new Map<string, HTMLElement>();
  readonly #paths = new Map<string, SVGPathElement>();
  readonly #labels = new Map<string, HTMLElement>();
  readonly #steps: HTMLElement[];
  readonly #reduced = prefersReducedMotion();
  #visible = false;
  #running = false;
  #current = -1;
  #token = 0;

  constructor(root: HTMLElement) {
    this.#root = root;
    const svg = root.querySelector<SVGSVGElement>("svg[data-wires]");
    if (!svg?.parentElement) throw new Error("flow without svg[data-wires]");
    this.#svg = svg;
    this.#canvas = svg.parentElement;
    this.#edges = JSON.parse(root.dataset.edges ?? "[]") as EdgeSpec[];
    for (const node of root.querySelectorAll<HTMLElement>("[data-node]")) {
      this.#nodes.set(node.dataset.node ?? "", node);
    }
    this.#steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
  }

  start(): void {
    this.#build();
    this.#layout();
    new ResizeObserver(() => this.#layout()).observe(this.#canvas);
    this.#steps.forEach((step, index) => {
      step.querySelector("button")?.addEventListener("click", () => this.#jump(index));
    });
    if (this.#reduced) {
      this.#showAll();
      return;
    }
    watchInView(
      this.#root,
      (visible) => {
        this.#visible = visible;
        if (visible && !this.#running) void this.#run(Math.max(0, this.#current));
      },
      { threshold: 0.25 },
    );
  }

  #build(): void {
    for (const edge of this.#edges) {
      const id = `${edge.from}-${edge.to}`;
      const path = document.createElementNS(SVG, "path");
      path.classList.add("flow-wire");
      path.dataset.edge = id;
      this.#svg.append(path);
      this.#paths.set(id, path);
      if (edge.label) {
        const label = document.createElement("span");
        label.className = "flow-label";
        label.textContent = edge.label;
        label.setAttribute("aria-hidden", "true");
        this.#canvas.append(label);
        this.#labels.set(id, label);
      }
    }
  }

  #layout(): void {
    const origin = this.#canvas.getBoundingClientRect();
    this.#svg.setAttribute("viewBox", `0 0 ${origin.width} ${origin.height}`);
    for (const edge of this.#edges) {
      const from = this.#nodes.get(edge.from);
      const to = this.#nodes.get(edge.to);
      const id = `${edge.from}-${edge.to}`;
      const path = this.#paths.get(id);
      if (!from || !to || !path) continue;
      if (from.offsetParent === null || to.offsetParent === null) {
        path.setAttribute("d", "");
        continue;
      }
      const d = roundedPath(route(boxOf(from, origin), boxOf(to, origin), Boolean(edge.fan)));
      path.setAttribute("d", d);
      const label = this.#labels.get(id);
      if (label && d) {
        const length = path.getTotalLength();
        const middle = path.getPointAtLength(length / 2);
        label.style.left = `${middle.x}px`;
        label.style.top = `${middle.y}px`;
      }
    }
  }

  async #run(from: number): Promise<void> {
    this.#running = true;
    const token = ++this.#token;
    let index = from;
    while (this.#visible && token === this.#token) {
      if (index === 0) this.#reset();
      await this.#playStep(index, token);
      if (token !== this.#token) return;
      await wait(index === this.#steps.length - 1 ? 2600 : 1300);
      index = (index + 1) % this.#steps.length;
    }
    if (token === this.#token) this.#running = false;
  }

  #jump(index: number): void {
    this.#token += 1;
    this.#reset();
    for (let earlier = 0; earlier < index; earlier += 1) this.#applyMarks(earlier);
    this.#running = false;
    if (this.#reduced) {
      this.#setCurrent(index);
      this.#applyMarks(index);
      return;
    }
    void this.#run(index);
  }

  async #playStep(index: number, token: number): Promise<void> {
    const step = this.#steps[index];
    if (!step) return;
    this.#setCurrent(index);
    const waves = (step.dataset.waves ?? "")
      .split("|")
      .map((wave) => wave.split(",").filter(Boolean))
      .filter((wave) => wave.length > 0);
    this.#highlight(waves.flat(), step.dataset.focus);
    if (waves.length === 0) await wait(700);
    for (const wave of waves) {
      if (token !== this.#token) return;
      await Promise.all(wave.map((id) => this.#send(id)));
    }
    if (token !== this.#token) return;
    this.#applyMarks(index);
  }

  #setCurrent(index: number): void {
    this.#current = index;
    this.#steps.forEach((step, position) => {
      step.classList.toggle("is-current", position === index);
      step.classList.toggle("is-past", position < index);
      step.querySelector("button")?.setAttribute("aria-current", position === index ? "step" : "false");
    });
  }

  #highlight(edgeIds: readonly string[], focus: string | undefined): void {
    const active = new Set<string>(focus ? focus.split(" ") : []);
    for (const id of edgeIds) {
      const edge = this.#edges.find((candidate) => `${candidate.from}-${candidate.to}` === id);
      if (edge) {
        active.add(edge.from);
        active.add(edge.to);
      }
    }
    for (const [name, node] of this.#nodes) node.classList.toggle("is-active", active.has(name));
    for (const [id, path] of this.#paths) path.classList.toggle("is-live", edgeIds.includes(id));
  }

  #send(id: string): Promise<void> {
    const path = this.#paths.get(id);
    if (!path || !path.getAttribute("d")) return Promise.resolve();
    const length = path.getTotalLength();
    const comet = Math.min(46, length * 0.45);
    const pulse = path.cloneNode() as SVGPathElement;
    pulse.classList.remove("is-live");
    pulse.classList.add("flow-pulse");
    pulse.style.strokeDasharray = `${comet} ${length + comet}`;
    this.#svg.append(pulse);
    const duration = 650 + length * 1.4;
    const animation = pulse.animate(
      [{ strokeDashoffset: comet }, { strokeDashoffset: -length }],
      { duration, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
    );
    const edge = this.#edges.find((candidate) => `${candidate.from}-${candidate.to}` === id);
    return animation.finished
      .catch(() => undefined)
      .then(() => {
        pulse.remove();
        const target = edge ? this.#nodes.get(edge.to) : undefined;
        if (target) {
          target.classList.remove("is-hit");
          void target.offsetWidth;
          target.classList.add("is-hit");
        }
      });
  }

  #applyMarks(index: number): void {
    const marks = this.#steps[index]?.dataset.marks ?? "";
    for (const mark of marks.split(" ").filter(Boolean)) {
      const [name, state] = mark.split(":");
      const node = name ? this.#nodes.get(name) : undefined;
      if (node && state) node.classList.add(`is-${state}`);
    }
  }

  #reset(): void {
    for (const node of this.#nodes.values()) {
      for (const name of [...node.classList]) {
        if (name.startsWith("is-")) node.classList.remove(name);
      }
    }
  }

  #showAll(): void {
    this.#steps.forEach((_step, index) => this.#applyMarks(index));
    this.#setCurrent(this.#steps.length - 1);
    for (const path of this.#paths.values()) path.classList.add("is-live");
  }
}

export function startFlows(): void {
  mountAll("[data-flow]", (root) => new FlowDiagram(root).start());
}
