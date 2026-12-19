/**
 * Light and dark. The first visit follows the system; a click remembers the choice. The change is
 * a sunset or a sunrise over the whole page (daybreak.ts, View Transitions); without them, or with
 * reduced motion, it simply switches.
 */
import { hangSky, playSky } from "./daybreak";
import { reducedMotion } from "./motion";

type Theme = "light" | "dark";
const KEY = "celeste-theme";

export function initTheme(): void {
  const html = document.documentElement;
  const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")];
  const current = (): Theme => (html.dataset.theme === "dark" ? "dark" : "light");

  const label = () => {
    const dark = current() === "dark";
    for (const b of buttons)
      b.setAttribute("aria-label", (dark ? b.dataset.labelLight : b.dataset.labelDark) ?? "");
  };

  // The wheel of the toggle never turns back: every change adds half a turn.
  let turn = current() === "dark" ? 180 : 0;

  const set = (theme: Theme, remember: boolean) => {
    if (theme !== current()) turn += 180;
    html.dataset.theme = theme;
    for (const b of buttons) b.style.setProperty("--turn", `${turn}deg`);
    if (remember) {
      try {
        localStorage.setItem(KEY, theme);
      } catch {
        /* the choice lasts for this page only */
      }
    }
    label();
  };

  const toggle = (e: Event) => {
    const button = e.currentTarget as HTMLElement;
    const next: Theme = current() === "dark" ? "light" : "dark";
    if (!document.startViewTransition || reducedMotion()) return set(next, true);
    // The pressed toggle stays above both looks, so its sun and moon are seen changing places.
    button.style.setProperty("view-transition-name", "theme-toggle");
    let sky: HTMLCanvasElement | undefined;
    const vt = document.startViewTransition(() => {
      set(next, true);
      button.classList.add("turning");
      sky = hangSky();
    });
    vt.ready
      .then(() => sky && playSky(sky, next === "dark", button.getBoundingClientRect()))
      .catch(() => {});
    vt.finished.finally(() => {
      sky?.remove();
      button.classList.remove("turning");
      button.style.removeProperty("view-transition-name");
    });
  };

  for (const b of buttons) b.addEventListener("click", toggle);

  // Follow the system until the visitor chooses.
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem(KEY);
    } catch {
      /* no storage: keep following */
    }
    if (!chosen) set(e.matches ? "dark" : "light", false);
  });

  label();
}
