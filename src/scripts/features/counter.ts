import { onceInView } from "../core/loop";
import { easeOutExpo } from "../core/math";
import { prefersReducedMotion } from "../core/motion";

/** <span data-count-to="1080" data-decimals="0">1,080</span> counts up when first seen. */
export function startCounters(): void {
  for (const element of document.querySelectorAll<HTMLElement>("[data-count-to]")) {
    const target = Number(element.dataset.countTo);
    if (!Number.isFinite(target)) continue;
    const decimals = Number(element.dataset.decimals ?? 0);
    const format = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    if (prefersReducedMotion()) continue;
    element.textContent = format.format(0);
    onceInView(element, () => {
      const duration = 1800;
      const start = performance.now();
      const step = (now: number): void => {
        const t = Math.min(1, (now - start) / duration);
        element.textContent = format.format(target * easeOutExpo(t));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
}
