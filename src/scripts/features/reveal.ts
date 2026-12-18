/** Elements marked data-reveal fade and rise into place the first time they are seen. */
export function startReveal(): void {
  for (const group of document.querySelectorAll<HTMLElement>("[data-reveal-group]")) {
    let index = 0;
    for (const child of group.querySelectorAll<HTMLElement>(":scope > [data-reveal]")) {
      if (!child.style.getPropertyValue("--d")) child.style.setProperty("--d", String(index));
      index += 1;
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.1 },
  );

  for (const element of document.querySelectorAll("[data-reveal]")) observer.observe(element);
}
