import { mountAll, wait } from "../core/dom";
import { onceInView } from "../core/loop";
import { prefersReducedMotion } from "../core/motion";

/**
 * The four checks of a payment as a simulator: a token walks through the gates of the
 * chosen attempt and stops at the first one that fails. The table under it remembers every
 * attempt played. First sight plays all four; a click replays one.
 */
class Gates {
  readonly #root: HTMLElement;
  readonly #track: HTMLElement;
  readonly #token: HTMLElement;
  readonly #start: HTMLElement;
  readonly #gates: HTMLElement[];
  readonly #result: HTMLElement;
  readonly #resultText: HTMLElement;
  readonly #tabs: HTMLButtonElement[];
  readonly #live: HTMLElement | null;
  readonly #reduced = prefersReducedMotion();
  #run = 0;
  #autoplay = false;
  #position = { x: 0, y: 0 };

  constructor(root: HTMLElement) {
    const need = <T extends Element>(selector: string): T => {
      const element = root.querySelector<T>(selector);
      if (!element) throw new Error(`gates: missing ${selector}`);
      return element;
    };
    this.#root = root;
    this.#track = need("[data-gates-track]");
    this.#token = need("[data-gates-token]");
    this.#start = need("[data-gates-start]");
    this.#result = need("[data-gates-result]");
    this.#resultText = need("[data-gates-result-text]");
    this.#gates = [...root.querySelectorAll<HTMLElement>("[data-gate]")];
    this.#tabs = [...root.querySelectorAll<HTMLButtonElement>("[data-scenario]")];
    this.#live = root.querySelector("[data-gates-live]");
  }

  start(): void {
    this.#tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        this.#autoplay = false;
        void this.#play(index);
      });
    });
    if (this.#reduced) {
      this.#tabs.forEach((_tab, index) => this.#fillRow(index));
      return;
    }
    onceInView(
      this.#root,
      () => {
        void this.#playAll();
      },
      { threshold: 0.35 },
    );
  }

  async #playAll(): Promise<void> {
    this.#autoplay = true;
    for (let index = 0; index < this.#tabs.length; index += 1) {
      if (!this.#autoplay) return;
      await this.#play(index);
      if (!this.#autoplay) return;
      await wait(1300);
    }
    this.#autoplay = false;
  }

  async #play(index: number): Promise<void> {
    const run = ++this.#run;
    const tab = this.#tabs[index];
    if (!tab) return;
    const verdicts = (tab.dataset.verdicts ?? "").split(" ");
    const ok = tab.dataset.ok === "true";
    const outcome = tab.dataset.outcome ?? "";

    this.#tabs.forEach((other) => other.setAttribute("aria-pressed", String(other === tab)));
    for (const gate of this.#gates) gate.dataset.state = "idle";
    this.#result.dataset.state = "idle";
    this.#resultText.textContent = "…";
    this.#token.classList.remove("is-stopped", "is-paid");

    if (this.#reduced) {
      this.#showStatic(verdicts, ok, outcome);
      this.#fillRow(index);
      return;
    }

    await this.#moveTo(this.#start, 0);
    this.#token.classList.add("is-on");
    await wait(250);

    for (let gateIndex = 0; gateIndex < this.#gates.length; gateIndex += 1) {
      const gate = this.#gates[gateIndex];
      if (!gate || this.#run !== run) return;
      const verdict = verdicts[gateIndex];
      if (!verdict) {
        gate.dataset.state = "skip";
        continue;
      }
      await this.#moveTo(gate, 620);
      if (this.#run !== run) return;
      gate.dataset.state = verdict;
      if (verdict === "fail") {
        this.#token.classList.add("is-stopped");
        for (const rest of this.#gates.slice(gateIndex + 1)) rest.dataset.state = "skip";
        await wait(500);
        break;
      }
      await wait(260);
    }
    if (this.#run !== run) return;
    await this.#moveTo(this.#result, 620);
    if (this.#run !== run) return;
    if (ok) this.#token.classList.add("is-paid");
    this.#token.classList.remove("is-on");
    this.#result.dataset.state = ok ? "ok" : "fail";
    this.#resultText.textContent = ok || outcome === "Nothing charged" ? outcome : `${outcome}: nothing charged`;
    const label = tab.querySelector(".gates__tab-label")?.textContent ?? "";
    if (this.#live) this.#live.textContent = `${label}: ${this.#resultText.textContent}`;
    this.#fillRow(index);
  }

  #showStatic(verdicts: readonly string[], ok: boolean, outcome: string): void {
    this.#gates.forEach((gate, index) => {
      gate.dataset.state = verdicts[index] ?? "skip";
    });
    this.#result.dataset.state = ok ? "ok" : "fail";
    this.#resultText.textContent = outcome;
  }

  async #moveTo(element: HTMLElement, duration: number): Promise<void> {
    const track = this.#track.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const wide = window.matchMedia("(min-width: 900px)").matches;
    // On a phone the token runs down the rail on the left; on a wide screen, along the row.
    const target = wide
      ? { x: rect.left - track.left + rect.width / 2, y: rect.top - track.top + rect.height / 2 }
      : { x: 44, y: rect.top - track.top + rect.height / 2 };
    const from = this.#position;
    this.#position = target;
    const animation = this.#token.animate(
      [
        { transform: `translate(${from.x}px, ${from.y}px)` },
        { transform: `translate(${target.x}px, ${target.y}px)` },
      ],
      { duration, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
    );
    await animation.finished.catch(() => undefined);
  }

  #fillRow(index: number): void {
    const tab = this.#tabs[index];
    if (!tab) return;
    const verdicts = (tab.dataset.verdicts ?? "").split(" ");
    const ok = tab.dataset.ok === "true";
    this.#gates.forEach((_gate, column) => {
      const verdict = verdicts[column];
      this.#setCell(
        `${index}-${column}`,
        verdict === "pass" ? "✓" : verdict === "fail" ? "✕" : "—",
        verdict === "pass" ? "is-pass" : verdict === "fail" ? "is-fail" : "",
      );
    });
    this.#setCell(`${index}-result`, ok ? "Paid" : "Nothing charged", ok ? "is-paid" : "is-none");
  }

  #setCell(id: string, text: string, tone: string): void {
    const cell = this.#root.querySelector(`[data-cell="${id}"]`);
    if (!cell) return;
    const mark = document.createElement("span");
    mark.className = `cell-mark ${tone} is-new`.trim();
    mark.textContent = text;
    cell.replaceChildren(mark);
  }
}

export function startGates(): void {
  mountAll("[data-gates]", (root) => new Gates(root).start());
}
