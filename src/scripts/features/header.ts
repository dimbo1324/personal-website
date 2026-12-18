/**
 * The header turns to glass once the page scrolls, slides away while reading down and
 * comes back on the way up. The mobile menu is a native popover; this only locks the page
 * behind it and keeps aria-expanded honest.
 */
export function startHeader(): void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  const update = (): void => {
    ticking = false;
    const y = window.scrollY;
    header.toggleAttribute("data-scrolled", y > 8);
    const delta = y - lastY;
    const menuOpen = document.documentElement.classList.contains("menu-open");
    const focused = header.contains(document.activeElement);
    if (y < 240 || delta < -6 || menuOpen || focused) header.removeAttribute("data-hidden");
    else if (delta > 6) header.setAttribute("data-hidden", "");
    lastY = y;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  header.addEventListener("focusin", () => header.removeAttribute("data-hidden"));
  update();

  const menu = document.querySelector<HTMLElement>("[data-menu]");
  if (!menu) return;
  const toggles = document.querySelectorAll<HTMLElement>(`[popovertarget="${menu.id}"]`);
  menu.addEventListener("toggle", (event) => {
    const open = (event as ToggleEvent).newState === "open";
    document.documentElement.classList.toggle("menu-open", open);
    for (const toggle of toggles) toggle.setAttribute("aria-expanded", String(open));
  });
  for (const link of menu.querySelectorAll("a")) {
    link.addEventListener("click", () => menu.hidePopover());
  }
}
