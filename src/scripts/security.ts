/**
 * Try to fool it. The coin runs along the line from the left and stops at the first gate that
 * does not let it through: that gate turns coral and shakes, and the answer appears. A real
 * customer passes every gate, and the line smiles.
 */
import { recall, remember, returned } from "./memory";
import { animate, mix, reducedMotion, smooth, span, spring } from "./motion";

const GATES = [0.299, 0.479, 0.66, 0.84];
/** The gate each try stops at; the real customer stops nowhere. */
const STOP_AT = [-1, 0, 2, 3];
const DURATION = [1.5, 0.8, 1.25, 1.4];
const SUN = "#FFC83D";
const CORAL = "#FF6B5E";
const IDLE = "#7F89D6";

export function initSecurity(root: HTMLElement): void {
  const scene = root.querySelector<HTMLElement>("[data-gates-scene]");
  const svg = root.querySelector<SVGSVGElement>("[data-gates-svg]");
  const line = root.querySelector<SVGPathElement>("[data-gates-line]");
  const rail = root.querySelector<SVGPathElement>(".gates-rail");
  const coin = root.querySelector<HTMLElement>("[data-gates-coin]");
  const gates = [...root.querySelectorAll<SVGPathElement>("[data-gate]")];
  const inputs = [...root.querySelectorAll<HTMLInputElement>("[data-try]")];
  if (!scene || !svg || !line || !rail || !coin || gates.length !== 4) return;
  const reduce = reducedMotion();
  let stop: (() => void) | null = null;
  const saved = returned() ? recall<string>("try") : null;
  if (saved !== null) for (const i of inputs) i.checked = i.value === saved;
  let current = Number(inputs.find((i) => i.checked)?.value ?? 1);

  const draw = (k: number, t: number, lag: number) => {
    const W = scene.clientWidth;
    const H = scene.clientHeight;
    const s = H / 260;
    const y = H / 2;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const ok = k === 0;
    const gateIndex = STOP_AT[k] ?? -1;
    const gx = GATES.map((g) => g * W);
    const dur = DURATION[k] ?? 1;
    const p = smooth(span(t, lag, lag + dur));
    const end = ok ? W + 60 : (gx[gateIndex] ?? W) - 34 * s;
    const x = -60 + (end + 60) * p;
    const after = Math.max(0, t - lag - dur);
    const hit = span(t, lag + dur - 0.05, lag + dur + 0.12);
    const bump = ok
      ? 0
      : 14 * s * Math.exp(-6 * after) * Math.sin(after * 24) * (t > lag + dur ? 1 : 0);
    gates.forEach((gate, i) => {
      const bad = i === gateIndex;
      const shake = bad ? 14 * s * Math.exp(-5 * after) * Math.sin(after * 26) * hit : 0;
      const g = (gx[i] ?? 0) + shake;
      gate.setAttribute(
        "d",
        `M${g.toFixed(1)} ${(y - 66 * s).toFixed(1)} Q${(g + 26 * s).toFixed(1)} ${y} ${g.toFixed(1)} ${(y + 66 * s).toFixed(1)}`,
      );
      gate.style.stroke = bad ? mix(IDLE, CORAL, hit) : x > (gx[i] ?? 0) ? SUN : IDLE;
    });
    const bend = ok ? 40 * s * spring(span(t, lag + dur, lag + dur + 1.1), 2.2, 5) : 0;
    rail.setAttribute("d", `M-10 ${y} L${W + 10} ${y}`);
    line.setAttribute(
      "d",
      ok && bend > 0
        ? `M0 ${y} Q${W / 2} ${(y + 2 * bend).toFixed(1)} ${W} ${y}`
        : `M-10 ${y} L${Math.max(-10, x + bump).toFixed(1)} ${y}`,
    );
    line.style.stroke = ok ? SUN : "#FFFFFF";
    coin.style.transform = `translate(${(x + bump).toFixed(1)}px, 0)`;
    coin.style.opacity = x < W + 30 ? "1" : "0";
    root.classList.toggle("waiting", t < lag + dur);
    return t < lag + dur + 1.3;
  };

  const play = (k: number, lag: number) => {
    stop?.();
    current = k;
    if (reduce) {
      draw(k, 99, 0);
      return;
    }
    stop = animate((t) => draw(k, t, lag));
  };

  for (const input of inputs)
    input.addEventListener("change", () => input.checked && remember("try", input.value));
  for (const input of inputs)
    input.addEventListener("change", () => input.checked && play(Number(input.value), 0.35));
  addEventListener("resize", () => draw(current, 99, 0));

  // The page starts with a photo on a screen, played once the scene is in view.
  draw(current, 0, 1);
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      play(current, 0.9);
    },
    { threshold: 0.5 },
  );
  io.observe(scene);
}
