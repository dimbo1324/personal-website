/**
 * Light and dark. The first visit follows the system; a click remembers the choice. The new theme
 * rises from below with the same smile-curved curtain as a page change (View Transitions);
 * without them, or with reduced motion, it simply switches.
 */
import { reducedMotion } from "./motion";

type Theme = "light" | "dark";
const KEY = "celeste-theme";

declare global {
  interface Window {
    celesteCurtain?: (vt: ViewTransition, kind: "page" | "theme") => void;
  }
}

export function initTheme(): void {
  const html = document.documentElement;
  const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]")];
  const current = (): Theme => (html.dataset.theme === "dark" ? "dark" : "light");

  const label = () => {
    const dark = current() === "dark";
    for (const b of buttons)
      b.setAttribute("aria-label", (dark ? b.dataset.labelLight : b.dataset.labelDark) ?? "");
  };

  const set = (theme: Theme, remember: boolean) => {
    html.dataset.theme = theme;
    if (remember) {
      try {
        localStorage.setItem(KEY, theme);
      } catch {
        /* the choice lasts for this page only */
      }
    }
    label();
  };

  const toggle = () => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    if (!document.startViewTransition || reducedMotion()) return set(next, true);
    const vt = document.startViewTransition(() => set(next, true));
    vt.ready.then(() => window.celesteCurtain?.(vt, "theme")).catch(() => {});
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
