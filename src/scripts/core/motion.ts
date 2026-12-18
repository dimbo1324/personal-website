const query = window.matchMedia("(prefers-reduced-motion: reduce)");

export function prefersReducedMotion(): boolean {
  return query.matches;
}

export function onMotionPreferenceChange(listener: (reduced: boolean) => void): void {
  query.addEventListener("change", (event) => listener(event.matches));
}

export const finePointer = (): boolean => window.matchMedia("(pointer: fine)").matches;
