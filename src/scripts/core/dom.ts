/** Runs `mount` once for every element matching `selector`; one failure never stops the rest. */
export function mountAll<T extends HTMLElement = HTMLElement>(
  selector: string,
  mount: (element: T) => void,
): void {
  for (const element of document.querySelectorAll<T>(selector)) {
    if (element.dataset.mounted === "true") continue;
    element.dataset.mounted = "true";
    try {
      mount(element);
    } catch (error) {
      console.error(`[celeste] ${selector} failed to start`, error);
    }
  }
}

export function required<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`missing ${selector}`);
  return element;
}

export const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, ms));
