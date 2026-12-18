/** The menu: the floating bar once the page scrolls, the language list, the full-screen menu. */

export function initHeader(): void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    header.toggleAttribute("data-bar", scrollY > 24);
  };
  addEventListener("scroll", () => (frame ||= requestAnimationFrame(update)), { passive: true });
  update();

  // The language list closes on a click elsewhere and on Escape.
  const lang = header.querySelector<HTMLDetailsElement>("[data-lang-menu]");
  if (lang) {
    document.addEventListener("click", (e) => {
      if (lang.open && !lang.contains(e.target as Node)) lang.open = false;
    });
    lang.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lang.open) {
        lang.open = false;
        lang.querySelector("summary")?.focus();
      }
    });
  }

  // The full-screen menu (a popover): focus goes into it, and back to the button when it closes.
  const menu = header.querySelector<HTMLElement>("[data-menu]");
  const opener = header.querySelector<HTMLButtonElement>(".menu-button");
  menu?.addEventListener("toggle", (e) => {
    const state = (e as ToggleEvent).newState;
    if (state === "open") menu.querySelector<HTMLElement>(".menu-nav a")?.focus();
    else opener?.focus({ preventScroll: true });
  });
  // A wide screen has the full menu row: never leave the overlay open there.
  matchMedia("(min-width: 75rem)").addEventListener("change", (e) => {
    if (e.matches && menu?.matches(":popover-open")) menu.hidePopover();
  });
}
