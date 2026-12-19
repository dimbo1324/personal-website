/**
 * The change of the theme, played over the page: the sun comes out of the toggle, lies down on the
 * line, bends it into a smile with its weight and takes the day down with it; the night comes after
 * it with a few stars. Back to light it rises from below on the same line and goes into the toggle.
 * The two looks of the page come from a View Transition; the sky is one canvas above them both.
 */
import { clamp, easeInOut, lerp, mix, smooth, span } from "./motion";

const TIME = 1350; // ms
const STEPS = 36;
const SUN = "#ffc83d";
const LOW = "#ff7a45"; // the sun by the horizon
const TOGGLE = 8; // px: the sun inside the toggle

/** The empty sky: part of the new page, so it is there before the transition starts. */
export function hangSky(): HTMLCanvasElement {
  document.querySelectorAll(".theme-sky").forEach((old) => old.remove());
  const canvas = document.createElement("canvas");
  canvas.className = "theme-sky";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  return canvas;
}

export function playSky(canvas: HTMLCanvasElement, dark: boolean, toggle: DOMRect): void {
  const context = canvas.getContext("2d");
  const W = innerWidth;
  const H = innerHeight;
  const deep = clamp(Math.min(W, H) * 0.2, 70, 190); // how far the sun bends the line
  const big = clamp(Math.min(W, H) * 0.075, 30, 74);
  const thick = clamp(W / 110, 6, 13);
  const above = -thick - 12;
  const below = H + big * 2 + 40;

  // The line: straight just out of sight, deepest half-way. The night is over it, the day under it.
  const line = (t: number) => {
    const e = lerp(smooth(t), easeInOut(t), 0.35);
    return {
      y: dark ? lerp(above, below, e) : lerp(below, above, e),
      bend: deep * Math.sin(Math.PI * e) ** 0.8,
    };
  };

  const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
    const { y, bend } = line(i / STEPS);
    const curve = `Q${W / 2} ${(y + 2 * bend).toFixed(1)}`;
    return {
      offset: i / STEPS,
      clipPath: dark
        ? `path("M0 ${-H} L${W} ${-H} L${W} ${y.toFixed(1)} ${curve} 0 ${y.toFixed(1)}Z")`
        : `path("M0 ${y.toFixed(1)} ${curve} ${W} ${y.toFixed(1)} L${W} ${H * 3} L0 ${H * 3}Z")`,
    };
  });
  const show = document.documentElement.animate(frames, {
    duration: TIME,
    easing: "linear",
    fill: "both",
    pseudoElement: "::view-transition-new(root)",
  });
  if (!context) return;

  const density = Math.min(devicePixelRatio, matchMedia("(hover: none)").matches ? 1 : 1.5);
  canvas.width = Math.round(W * density);
  canvas.height = Math.round(H * density);
  context.scale(density, density);
  const home = { x: toggle.x + toggle.width / 2, y: toggle.y + toggle.height / 2 };
  const stars = Array.from({ length: Math.round(clamp(W / 18, 24, 90)) }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 0.6 + Math.random() * 1.5,
    beat: Math.random() * 6,
  }));

  const draw = () => {
    const t = clamp((Number(show.currentTime) || 0) / TIME);
    context.clearRect(0, 0, W, H);
    const { y, bend } = line(t);

    // Out of the toggle at the start of the evening, into it at the end of the morning.
    const away = dark ? smooth(span(t, 0, 0.34)) : 1 - smooth(span(t, 0.66, 1));
    const r = lerp(TOGGLE, big, away);
    const x = lerp(home.x, W / 2, away);
    const u = x / W;
    const rest = y + 4 * bend * u * (1 - u) - r * 0.72 - thick / 2;
    const sy = lerp(home.y, rest, away);
    const low = clamp(sy / H);
    const heat = dark ? smooth(low) : smooth(1 - clamp((H - sy) / (H * 0.7)));
    const sun = mix(SUN, LOW, heat);

    if (dark) {
      const gone = 1 - smooth(span(t, 0.72, 1));
      context.fillStyle = "#ffffff";
      for (const s of stars) {
        const a = clamp((y - s.y) / 140) * gone * (0.55 + 0.45 * Math.sin(t * 16 + s.beat));
        if (a <= 0.01) continue;
        context.globalAlpha = a;
        context.beginPath();
        context.arc(s.x, s.y, s.r, 0, 7);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    // The light around it colours both the day it leaves and the night that comes.
    const power = Math.sin(Math.PI * clamp(t * 0.96 + 0.02));
    const reach = Math.max(W, H) * 0.62;
    const glow = context.createRadialGradient(x, sy, r * 0.6, x, sy, reach);
    const tint = (a: number) =>
      Math.round(clamp(a * power) * 255)
        .toString(16)
        .padStart(2, "0");
    glow.addColorStop(0, `${mix("#ffe08a", "#ffa257", heat)}${tint(0.78)}`);
    glow.addColorStop(0.16, `${mix("#ffcf70", "#ff7d55", heat)}${tint(0.5)}`);
    glow.addColorStop(0.45, `${mix("#ffb6a0", "#a8468e", heat)}${tint(0.26)}`);
    glow.addColorStop(1, `#6a3fa000`);
    context.fillStyle = glow;
    context.fillRect(0, 0, W, H);

    context.strokeStyle = sun;
    context.lineWidth = thick;
    context.beginPath();
    context.moveTo(-20, y);
    context.quadraticCurveTo(W / 2, y + 2 * bend, W + 20, y);
    context.stroke();

    // Rays, then the disc.
    const spin = t * (dark ? 1.4 : -1.4);
    context.lineCap = "round";
    context.lineWidth = r * 0.13;
    context.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = spin + (i * Math.PI) / 6;
      const from = r * 1.28;
      const to = r * (1.5 + 0.1 * Math.sin(t * 20 + i * 2));
      context.moveTo(x + Math.cos(a) * from, sy + Math.sin(a) * from);
      context.lineTo(x + Math.cos(a) * to, sy + Math.sin(a) * to);
    }
    context.stroke();
    const disc = context.createRadialGradient(x - r * 0.3, sy - r * 0.35, r * 0.1, x, sy, r);
    disc.addColorStop(0, "#fff2c4");
    disc.addColorStop(0.5, sun);
    disc.addColorStop(1, mix("#ffa51f", "#e8502e", heat));
    context.fillStyle = disc;
    context.beginPath();
    context.arc(x, sy, r, 0, 7);
    context.fill();

    if (t < 1 && canvas.isConnected) requestAnimationFrame(draw);
  };
  draw();
}
