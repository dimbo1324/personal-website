/**
 * The line of the scroll (see ScrollLine.astro): where the page is, as a coin on a bright horizon.
 * The coin follows with a little inertia and the line gives way more the faster it rolls. It draws
 * only while something moves.
 */
import { clamp, lerp, reducedMotion } from "./motion";

export function initScrollLine(root: HTMLElement): void {
  const rail = root.querySelector<SVGPathElement>("[data-sline-rail]");
  const done = [...root.querySelectorAll<SVGPathElement>("[data-sline-done]")];
  const ink = root.querySelector<SVGLinearGradientElement>("[data-sline-ink]");
  const coin = root.querySelector<HTMLElement>("[data-sline-coin]");
  const face = root.querySelector<HTMLElement>("[data-sline-face]");
  const strip = root.querySelector<HTMLElement>("[data-sline-strip]");
  if (!rail || !ink || !coin || !face || !strip) return;
  const html = document.documentElement;
  const reduce = reducedMotion();

  const REST = 4; // how deep the line gives under a resting coin, px
  let W = 1;
  let H = 48;
  let r = 12;
  let max = 0;
  let x = -1;
  let sag = REST;

  const pad = () => r + 8;
  const goal = () => pad() + (W - 2 * pad()) * clamp(max ? scrollY / max : 0);

  const draw = () => {
    const y = H - 13;
    const q = y + sag;
    const s = 58;
    const f = (n: number) => n.toFixed(1);
    const left = `M-10 ${f(y)} L${f(x - s)} ${f(y)} C${f(x - s * 0.5)} ${f(y)} ${f(x - s * 0.45)} ${f(q)} ${f(x)} ${f(q)}`;
    const right = `M${f(x)} ${f(q)} C${f(x + s * 0.45)} ${f(q)} ${f(x + s * 0.5)} ${f(y)} ${f(x + s)} ${f(y)} L${W + 10} ${f(y)}`;
    for (const p of done) p.setAttribute("d", left);
    rail.setAttribute("d", right);
    coin.style.transform = `translate(${f(x)}px, ${f(q - r - 2)}px)`;
    face.style.transform = `rotate(${((x - pad()) / r).toFixed(3)}rad)`;
    root.classList.toggle("end", max > 0 && scrollY >= max - 2);
  };

  let frame = 0;
  const tick = () => {
    frame = 0;
    const to = goal();
    const gap = to - x;
    x = reduce || x < 0 ? to : x + gap * 0.24;
    sag = reduce ? REST : lerp(sag, REST + Math.min(5, Math.abs(gap) * 0.09), 0.3);
    if (Math.abs(to - x) < 0.15 && Math.abs(sag - REST) < 0.05) {
      x = to;
      sag = REST;
    } else schedule();
    draw();
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const measure = () => {
    max = html.scrollHeight - innerHeight;
    root.hidden = max < 160;
    if (root.hidden) return;
    W = root.clientWidth;
    H = root.clientHeight;
    r = coin.offsetWidth / 2 || 12;
    ink.setAttribute("x2", String(W));
    x = goal();
    draw();
  };

  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", measure);
  new ResizeObserver(measure).observe(document.body);
  measure();

  // A mouse: click the line to go there, drag the coin to scroll.
  const place = (clientX: number) => clamp((clientX - pad()) / Math.max(1, W - 2 * pad())) * max;
  let grab: { id: number; dx: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const onCoin = coin.contains(e.target as Node);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    grab = { id: e.pointerId, dx: onCoin ? e.clientX - x : 0, moved: false };
    root.classList.add("dragging");
    if (!onCoin) scrollTo({ top: place(e.clientX), behavior: reduce ? "instant" : "smooth" });
  };
  const move = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    if (!grab.moved && Math.abs(e.movementX) < 1) return;
    grab.moved = true;
    scrollTo({ top: place(e.clientX - grab.dx), behavior: "instant" });
  };
  const up = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    root.classList.remove("dragging");
  };
  for (const el of [coin, strip]) {
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }
}
