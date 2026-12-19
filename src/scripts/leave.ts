/**
 * Leaving for another site (see LeaveGlass.astro). The whole scene takes under a second, well
 * within the time a browser lets a click open a new tab; if it still refuses, the site opens here.
 */
import { animate, back, clamp, lerp, reducedMotion } from "./motion";

const NAMES: Record<string, string> = {
  "youtube.com": "YouTube",
  "youtu.be": "YouTube",
  "t.me": "Telegram",
  "linkedin.com": "LinkedIn",
  "wa.me": "WhatsApp",
};
const OPEN_AFTER = 950; // ms from the click to the new tab
const EASE = "cubic-bezier(0.3, 0.75, 0.25, 1)";

const nameOf = (url: URL) => {
  const host = url.hostname.replace(/^www\./, "");
  return NAMES[host] ?? host;
};

export function initLeave(): void {
  const root = document.querySelector<HTMLElement>("[data-leave]");
  const drop = root?.querySelector<HTMLElement>("[data-leave-drop]");
  const ring = root?.querySelector<HTMLElement>("[data-leave-ring]");
  const body = root?.querySelector<HTMLElement>("[data-leave-body]");
  const mouth = root?.querySelector<SVGPathElement>("[data-leave-mouth]");
  const text = root?.querySelector<HTMLElement>("[data-leave-text]");
  if (!root || !drop || !ring || !body || !mouth || !text) return;
  if (!("showPopover" in root) || reducedMotion()) return;

  let timer = 0;
  let away = false; // the other site is open, the drop waits for the visitor to come back
  let busy = false;
  let at = { x: 0, y: 0, r: 1 };

  const smile = (k: number) =>
    mouth.setAttribute("d", `M-24 ${lerp(14, 9, k)} Q0 ${lerp(14, 42, k)} 24 ${lerp(14, 9, k)}`);

  const spread = (open: boolean) => {
    const small = `circle(0px at ${at.x}px ${at.y}px)`;
    const full = `circle(${at.r}px at ${at.x}px ${at.y}px)`;
    const options = { duration: open ? 620 : 480, easing: EASE, fill: "both" as const };
    ring.animate(
      open
        ? [{ transform: "scale(0)" }, { transform: "scale(1)" }]
        : [{ transform: "scale(1)" }, { transform: "scale(0)" }],
      options,
    );
    return drop.animate(
      open ? [{ clipPath: small }, { clipPath: full }] : [{ clipPath: full }, { clipPath: small }],
      options,
    );
  };

  const close = () => {
    if (!busy) return;
    busy = false;
    away = false;
    clearTimeout(timer);
    body.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.9)" }], {
      duration: 220,
      easing: "ease-in",
      fill: "both",
    });
    const done = () => {
      if (!busy && root.matches(":popover-open")) root.hidePopover();
    };
    spread(false).finished.then(done, done);
  };

  const leave = (url: URL, x: number, y: number) => {
    busy = true;
    at = { x, y, r: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 12 };
    ring.style.cssText = `left:${x - at.r}px;top:${y - at.r}px;width:${2 * at.r}px;height:${2 * at.r}px`;
    text.textContent = "";
    smile(0);
    root.showPopover();
    text.textContent = (root.dataset.text ?? "{name}").replace("{name}", nameOf(url));
    spread(true);
    body.animate(
      [
        { opacity: 0, transform: "scale(0.5)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 420, delay: 160, easing: "cubic-bezier(0.34, 1.5, 0.64, 1)", fill: "both" },
    );
    animate((t) => {
      const k = clamp((t - 0.48) / 0.4);
      smile(k ? back(k) : 0);
      return busy && t < 0.9;
    });
    timer = window.setTimeout(() => {
      const tab = window.open(url.href, "_blank");
      if (!tab) {
        location.href = url.href;
        return;
      }
      tab.opener = null;
      away = true;
      // The tab opened in the background: no need to wait for a return.
      timer = window.setTimeout(() => document.visibilityState === "visible" && close(), 1100);
    }, OPEN_AFTER);
  };

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (!/^https?:$/.test(url.protocol) || url.origin === location.origin) return;
    e.preventDefault();
    if (busy) return;
    // From the keyboard a click has no place: start from the middle of the link.
    const box = link.getBoundingClientRect();
    const keyboard = e.clientX === 0 && e.clientY === 0;
    leave(
      url,
      keyboard ? box.x + box.width / 2 : e.clientX,
      keyboard ? box.y + box.height / 2 : e.clientY,
    );
  });

  // Back from the other site: the glass runs off.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && away) close();
  });
  addEventListener("pageshow", (e) => e.persisted && close());
  addEventListener("keydown", (e) => e.key === "Escape" && busy && !away && close());
}
