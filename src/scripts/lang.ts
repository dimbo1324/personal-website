/**
 * The language switch leads to the same page in the other language and keeps the place: before
 * leaving, the page notes which section is at the top and how far into it; the new page scrolls
 * there (see `restore.js`) and its headings slide in from below.
 */

const KEY = "celeste-lang";

function anchor(): { id: string; ratio: number } | null {
  const sections = [...document.querySelectorAll<HTMLElement>("main [data-anchor]")];
  const probe = innerHeight * 0.25;
  let best: HTMLElement | null = null;
  for (const el of sections) if (el.getBoundingClientRect().top <= probe) best = el;
  if (!best) return null;
  const rect = best.getBoundingClientRect();
  return {
    id: best.id,
    ratio: Math.min(1, Math.max(0, (probe - rect.top) / Math.max(1, rect.height))),
  };
}

export function initLangLinks(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-lang-link]")) {
    link.addEventListener("click", (e) => {
      if (link.getAttribute("aria-current")) {
        e.preventDefault();
        link.closest("details")?.removeAttribute("open");
        return;
      }
      const place = anchor();
      try {
        sessionStorage.setItem(
          KEY,
          JSON.stringify({ path: link.pathname, scroll: scrollY, ...place }),
        );
      } catch {
        /* no storage: the new page opens at the top */
      }
    });
  }
}
