import { mountAll } from "../core/dom";
import { Loop, runWhileVisible } from "../core/loop";
import { smoothstep } from "../core/math";
import { prefersReducedMotion } from "../core/motion";
import { applySmile, collectMorphTargets } from "./faceMorph";

/**
 * Plays the checkout app on the terminal. The whole payment is one timeline (seconds);
 * `viewAt(t)` says what the screen shows at any moment, so the player can loop it, hold a
 * step, or jump without keeping state of its own.
 */

export type Stage = "amount" | "look" | "analyzing" | "smile" | "confirmed" | "paid";
type ChipState = "idle" | "wait" | "ok";
type Screen = "amount" | "face" | "paid";

const AT = {
  key1: 0.6,
  key2: 1.1,
  charge: 2.0,
  face: 2.8,
  analyzing: 4.2,
  distance: 4.7,
  light: 5.3,
  smile: 6.4,
  liveness: 6.9,
  smileFrom: 7.2,
  smileTo: 8.0,
  smiled: 8.4,
  confirmed: 8.8,
  paid: 10.2,
  end: 13.8,
} as const;

/** Steps of How it works: each plays a slice of the timeline and holds its last frame. */
export const STEPS: ReadonlyArray<readonly [number, number]> = [
  [0, AT.face - 0.15],
  [AT.face, AT.smile - 0.1],
  [AT.smile, AT.confirmed + 1.2],
  [AT.confirmed + 1.2, AT.end - 0.3],
];

const TEXT: Record<"look" | "analyzing" | "smile" | "confirmed", readonly [string, string]> = {
  look: ["Look at the camera", "Place your face inside the oval"],
  analyzing: ["Analyzing your face", "Look calmly at the camera"],
  smile: ["Smile to pay", "First look calmly at the camera, then smile"],
  confirmed: ["Done! Smile confirmed", "Processing the payment…"],
};

interface View {
  readonly screen: Screen;
  readonly stage: Stage;
  readonly amount: string;
  readonly pressed: string | null;
  readonly charging: boolean;
  readonly ring: number;
  readonly chips: readonly [ChipState, ChipState, ChipState, ChipState];
  readonly smile: number;
  readonly check: number;
}

const chip = (t: number, from: number, done: number): ChipState =>
  t >= done ? "ok" : t >= from ? "wait" : "idle";

function viewAt(t: number): View {
  const stage: Stage =
    t < AT.face
      ? "amount"
      : t < AT.analyzing
        ? "look"
        : t < AT.smile
          ? "analyzing"
          : t < AT.confirmed
            ? "smile"
            : t < AT.paid
              ? "confirmed"
              : "paid";
  const screen: Screen = stage === "amount" ? "amount" : stage === "paid" ? "paid" : "face";
  const inPress = (at: number): boolean => t >= at && t < at + 0.22;
  const ring =
    t < AT.analyzing
      ? 0
      : t < AT.smile
        ? 0.62 * smoothstep(AT.analyzing, AT.smile - 0.2, t)
        : t < AT.confirmed
          ? 0.62 + 0.28 * smoothstep(AT.smile, AT.smiled, t)
          : 0.9 + 0.1 * smoothstep(AT.confirmed, AT.confirmed + 0.5, t);
  return {
    screen,
    stage,
    amount: t < AT.key1 ? "0" : t < AT.key2 ? "5" : "55",
    pressed: inPress(AT.key1) || inPress(AT.key2) ? "5" : null,
    charging: t >= AT.charge && t < AT.charge + 0.45,
    ring,
    chips: [
      chip(t, AT.analyzing, AT.distance),
      chip(t, AT.analyzing, AT.light),
      chip(t, AT.analyzing, AT.liveness),
      chip(t, AT.analyzing, AT.smiled),
    ],
    smile: smoothstep(AT.smileFrom, AT.smileTo, t),
    check: smoothstep(AT.paid + 0.2, AT.paid + 0.8, t),
  };
}

export class TerminalPlayer {
  readonly root: HTMLElement;
  readonly #screens = new Map<Screen, HTMLElement>();
  readonly #face: HTMLElement | null;
  readonly #amount: HTMLElement | null;
  readonly #keys: HTMLElement[];
  readonly #charge: HTMLElement | null;
  readonly #rings: SVGPathElement[];
  readonly #chips: HTMLElement[];
  readonly #title: HTMLElement | null;
  readonly #sub: HTMLElement | null;
  readonly #check: SVGPathElement | null;
  readonly #scanline: SVGRectElement | null;
  readonly #morph: ReturnType<typeof collectMorphTargets>;
  readonly #loop: Loop;
  #last: Partial<Record<string, string | number | boolean | null>> = {};
  #time = 0;
  #from = 0;
  #to: number = AT.end;
  #repeat = true;
  #wall = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    for (const screen of root.querySelectorAll<HTMLElement>("[data-screen]")) {
      this.#screens.set(screen.dataset.screen as Screen, screen);
    }
    this.#face = this.#screens.get("face") ?? null;
    this.#amount = root.querySelector("[data-amount]");
    this.#keys = [...root.querySelectorAll<HTMLElement>("[data-key]")];
    this.#charge = root.querySelector("[data-charge]");
    this.#rings = [...root.querySelectorAll<SVGPathElement>("[data-ring]")];
    this.#chips = [...root.querySelectorAll<HTMLElement>("[data-chip]")];
    this.#title = root.querySelector("[data-face-title]");
    this.#sub = root.querySelector("[data-face-sub]");
    this.#check = root.querySelector("[data-check]");
    this.#scanline = root.querySelector("[data-scanline]");
    this.#morph = collectMorphTargets(root);
    this.#loop = new Loop((dt) => this.#tick(dt));
  }

  /** Loops the whole payment while the terminal is on screen. */
  autoplay(): void {
    if (prefersReducedMotion()) {
      this.render(AT.confirmed + 0.8);
      return;
    }
    this.#from = 0;
    this.#to = AT.end;
    this.#repeat = true;
    runWhileVisible(this.root, this.#loop);
  }

  /** Plays one step of How it works and holds its last frame. */
  playStep(index: number): void {
    const step = STEPS[index];
    if (!step) return;
    const [from, to] = step;
    if (prefersReducedMotion()) {
      this.render(to);
      return;
    }
    this.#from = from;
    this.#to = to;
    this.#repeat = false;
    this.#time = from;
    this.#loop.start();
  }

  stop(): void {
    this.#loop.stop();
  }

  #tick(dt: number): void {
    this.#wall += dt;
    this.#time += dt;
    if (this.#time >= this.#to) {
      if (this.#repeat) this.#time = this.#from + ((this.#time - this.#from) % (this.#to - this.#from));
      else this.#time = this.#to;
    }
    this.render(this.#time);
  }

  render(t: number): void {
    const view = viewAt(t);
    if (this.#changed("screen", view.screen)) {
      for (const [name, element] of this.#screens) element.toggleAttribute("data-active", name === view.screen);
    }
    if (this.#changed("stage", view.stage)) {
      this.root.dataset.stage = view.stage;
      this.root.dispatchEvent(new CustomEvent("terminal:stage", { detail: view.stage, bubbles: true }));
      if (this.#face && view.screen === "face") {
        const phase = view.stage as keyof typeof TEXT;
        this.#face.dataset.phase = phase;
        this.#setText(TEXT[phase]);
      }
    }
    if (this.#amount && this.#changed("amount", view.amount)) this.#amount.textContent = view.amount;
    if (this.#changed("pressed", view.pressed)) {
      for (const key of this.#keys) key.toggleAttribute("data-pressed", key.dataset.key === view.pressed);
    }
    if (this.#charge && this.#changed("charging", view.charging)) {
      this.#charge.toggleAttribute("data-pressed", view.charging);
    }
    const ring = Math.round(view.ring * 1000) / 10;
    if (this.#changed("ring", ring)) {
      for (const path of this.#rings) path.style.strokeDasharray = `${ring} 100`;
    }
    view.chips.forEach((state, index) => {
      const element = this.#chips[index];
      if (element && this.#changed(`chip${index}`, state)) element.dataset.state = state;
    });
    const smile = Math.round(view.smile * 100) / 100;
    if (this.#changed("smile", smile)) applySmile(this.#morph, smile);
    const check = Math.round(view.check * 100) / 100;
    if (this.#check && this.#changed("check", check)) {
      this.#check.style.strokeDashoffset = String(1 - check);
    }
    if (this.#scanline && (view.stage === "analyzing" || view.stage === "smile")) {
      const y = 10 + 196 * (0.5 + 0.5 * Math.sin(this.#wall * 2.1));
      this.#scanline.setAttribute("y", y.toFixed(1));
    }
  }

  #setText([title, sub]: readonly [string, string]): void {
    if (!this.#title || !this.#sub) return;
    this.#title.textContent = title;
    this.#sub.textContent = sub;
    for (const element of [this.#title, this.#sub]) {
      element.removeAttribute("data-swap");
      void element.offsetWidth;
      element.setAttribute("data-swap", "");
    }
  }

  #changed(key: string, value: string | number | boolean | null): boolean {
    if (this.#last[key] === value) return false;
    this.#last[key] = value;
    return true;
  }
}

const players = new WeakMap<HTMLElement, TerminalPlayer>();

export function terminalFor(element: HTMLElement): TerminalPlayer | undefined {
  return players.get(element);
}

export function startTerminals(): void {
  mountAll("[data-terminal]", (root) => {
    const player = new TerminalPlayer(root);
    players.set(root, player);
    player.render(0);
    if (root.dataset.mode === "auto") player.autoplay();
  });
}
