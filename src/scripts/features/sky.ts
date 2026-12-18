import { Loop, runWhileVisible } from "../core/loop";
import { clamp, seededRandom } from "../core/math";
import { finePointer, prefersReducedMotion } from "../core/motion";

/**
 * The night sky behind every page. Stars are drawn from a fixed seed, so each page shows
 * the same sky and a page transition never reshuffles it. Depth layers drift with the
 * pointer and the scroll; now and then a meteor crosses.
 */

interface Star {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly size: number;
  readonly speed: number;
  readonly phase: number;
  readonly tint: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  readonly max: number;
}

const TINTS = ["255 255 255", "162 211 248", "95 211 255", "190 176 255"] as const;
const SEED = 20261218;

function makeSprite(rgb: string, size: number, sparkle: boolean): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const c = size / 2;
  const glow = ctx.createRadialGradient(c, c, 0, c, c, c);
  glow.addColorStop(0, `rgb(${rgb} / 1)`);
  glow.addColorStop(0.18, `rgb(${rgb} / 0.55)`);
  glow.addColorStop(0.5, `rgb(${rgb} / 0.08)`);
  glow.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  if (sparkle) {
    // The four-point sparkle of the Celeste banner.
    ctx.fillStyle = `rgb(${rgb} / 0.9)`;
    ctx.beginPath();
    ctx.moveTo(c, 0);
    ctx.quadraticCurveTo(c + size * 0.05, c - size * 0.05, size, c);
    ctx.quadraticCurveTo(c + size * 0.05, c + size * 0.05, c, size);
    ctx.quadraticCurveTo(c - size * 0.05, c + size * 0.05, 0, c);
    ctx.quadraticCurveTo(c - size * 0.05, c - size * 0.05, c, 0);
    ctx.fill();
  }
  return sprite;
}

class Sky {
  readonly #canvas: HTMLCanvasElement;
  readonly #ctx: CanvasRenderingContext2D;
  readonly #glows = TINTS.map((rgb) => makeSprite(rgb, 48, false));
  readonly #sparkles = TINTS.map((rgb) => makeSprite(rgb, 64, true));
  readonly #reduced = prefersReducedMotion();
  #stars: Star[] = [];
  #width = 0;
  #height = 0;
  #dpr = 1;
  #pointerX = 0;
  #pointerY = 0;
  #targetX = 0;
  #targetY = 0;
  #meteor: Meteor | null = null;
  #nextMeteor = 4;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2D canvas is unavailable");
    this.#canvas = canvas;
    this.#ctx = ctx;
  }

  start(): void {
    this.#resize();
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        this.#resize();
        if (this.#reduced) this.#draw(0);
      }, 120);
    });

    if (this.#reduced) {
      this.#draw(0);
      return;
    }

    if (finePointer()) {
      window.addEventListener(
        "pointermove",
        (event) => {
          this.#targetX = event.clientX / window.innerWidth - 0.5;
          this.#targetY = event.clientY / window.innerHeight - 0.5;
        },
        { passive: true },
      );
    }

    const loop = new Loop((dt, time) => this.#frame(dt, time));
    runWhileVisible(this.#canvas, loop, "0px");
  }

  #resize(): void {
    this.#dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.#width = window.innerWidth;
    this.#height = Math.max(window.innerHeight, document.documentElement.clientHeight);
    this.#canvas.width = Math.round(this.#width * this.#dpr);
    this.#canvas.height = Math.round(this.#height * this.#dpr);
    this.#ctx.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    this.#build();
  }

  #build(): void {
    const random = seededRandom(SEED);
    const count = Math.round(clamp((this.#width * this.#height) / 5200, 110, 380));
    const stars: Star[] = [];
    for (let index = 0; index < count; index += 1) {
      const depth = 0.25 + random() * 0.75;
      const tintRoll = random();
      stars.push({
        x: random(),
        y: random(),
        depth,
        size: (0.35 + random() ** 3 * 1.5) * (0.55 + depth * 0.6),
        speed: 0.35 + random() * 1.4,
        phase: random() * Math.PI * 2,
        tint: tintRoll < 0.55 ? 0 : tintRoll < 0.82 ? 1 : tintRoll < 0.95 ? 2 : 3,
      });
    }
    this.#stars = stars;
  }

  #frame(dt: number, time: number): void {
    this.#pointerX += (this.#targetX - this.#pointerX) * Math.min(1, dt * 2.2);
    this.#pointerY += (this.#targetY - this.#pointerY) * Math.min(1, dt * 2.2);
    this.#updateMeteor(dt);
    this.#draw(time);
  }

  #draw(time: number): void {
    const ctx = this.#ctx;
    const w = this.#width;
    const h = this.#height;
    ctx.clearRect(0, 0, w, h);
    const scroll = window.scrollY;

    for (const star of this.#stars) {
      const px = this.#pointerX * 26 * star.depth;
      const py = this.#pointerY * 16 * star.depth - scroll * 0.06 * star.depth;
      const x = star.x * w + px;
      let y = (star.y * h + py) % h;
      if (y < 0) y += h;
      const twinkle = this.#reduced ? 0.75 : 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
      const alpha = (0.25 + 0.75 * twinkle) * (0.35 + star.depth * 0.65);
      const tint = TINTS[star.tint] ?? TINTS[0];

      if (star.size > 1.35) {
        const sprite = (star.size > 1.75 ? this.#sparkles : this.#glows)[star.tint];
        if (!sprite) continue;
        const size = star.size * (star.size > 1.75 ? 9 : 7) * (0.85 + twinkle * 0.3);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      } else {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = `rgb(${tint})`;
        ctx.fillRect(x, y, star.size, star.size);
      }
    }

    this.#drawMeteor();
    ctx.globalAlpha = 1;
  }

  #updateMeteor(dt: number): void {
    if (this.#meteor) {
      const meteor = this.#meteor;
      meteor.life += dt;
      meteor.x += meteor.vx * dt;
      meteor.y += meteor.vy * dt;
      if (meteor.life > meteor.max) this.#meteor = null;
      return;
    }
    this.#nextMeteor -= dt;
    if (this.#nextMeteor > 0) return;
    this.#nextMeteor = 7 + Math.random() * 9;
    const leftToRight = Math.random() < 0.5;
    const speed = 900 + Math.random() * 500;
    const angle = (18 + Math.random() * 16) * (Math.PI / 180);
    this.#meteor = {
      x: leftToRight ? Math.random() * this.#width * 0.5 : this.#width * (0.5 + Math.random() * 0.5),
      y: Math.random() * this.#height * 0.35,
      vx: Math.cos(angle) * speed * (leftToRight ? 1 : -1),
      vy: Math.sin(angle) * speed,
      life: 0,
      max: 0.75 + Math.random() * 0.4,
    };
  }

  #drawMeteor(): void {
    const meteor = this.#meteor;
    if (!meteor) return;
    const ctx = this.#ctx;
    const fade = Math.sin((meteor.life / meteor.max) * Math.PI);
    const tail = 0.16;
    const gradient = ctx.createLinearGradient(
      meteor.x,
      meteor.y,
      meteor.x - meteor.vx * tail,
      meteor.y - meteor.vy * tail,
    );
    gradient.addColorStop(0, "rgb(220 240 255 / 0.95)");
    gradient.addColorStop(1, "rgb(95 211 255 / 0)");
    ctx.globalAlpha = fade * 0.8;
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(meteor.x, meteor.y);
    ctx.lineTo(meteor.x - meteor.vx * tail, meteor.y - meteor.vy * tail);
    ctx.stroke();
  }
}

export function startSky(): void {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-sky]");
  if (!canvas) return;
  try {
    new Sky(canvas).start();
  } catch (error) {
    console.error("[celeste] sky failed to start", error);
  }
}
