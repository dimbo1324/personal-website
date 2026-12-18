import { finePointer, prefersReducedMotion } from "../core/motion";

/**
 * Pointer effects for a fine pointer: a glow that follows the cursor inside cards and
 * buttons, buttons that lean towards it, and panels that tilt in 3D.
 */
export function startPointerEffects(): void {
  if (!finePointer()) return;

  document.addEventListener(
    "pointermove",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const host = target?.closest<HTMLElement>("[data-spotlight], .btn-primary");
      if (!host) return;
      const rect = host.getBoundingClientRect();
      host.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      host.style.setProperty("--my", `${event.clientY - rect.top}px`);
    },
    { passive: true },
  );

  if (prefersReducedMotion()) return;

  for (const element of document.querySelectorAll<HTMLElement>("[data-magnetic]")) {
    const strength = Number(element.dataset.magnetic) || 0.28;
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      element.style.translate = `${dx * strength}px ${dy * strength * 1.2}px`;
    });
    element.addEventListener("pointerleave", () => {
      element.style.translate = "";
    });
  }

  for (const element of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
    const max = Number(element.dataset.tilt) || 8;
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      element.style.setProperty("--ry", `${x * max}deg`);
      element.style.setProperty("--rx", `${-y * max}deg`);
    });
    element.addEventListener("pointerleave", () => {
      element.style.setProperty("--ry", "0deg");
      element.style.setProperty("--rx", "0deg");
    });
  }
}
