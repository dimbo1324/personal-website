export type ToastTone = "info" | "success" | "warning";

interface ToastOptions {
  readonly title: string;
  readonly body?: string;
  readonly tone?: ToastTone;
  readonly duration?: number;
}

const ICONS: Record<ToastTone, string> = {
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  warning: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
};

/** Shows a short notice in the corner; the region is aria-live, so it is also read out. */
export function toast({ title, body, tone = "info", duration = 5200 }: ToastOptions): void {
  const region = document.querySelector<HTMLElement>("[data-toasts]");
  if (!region) return;
  const item = document.createElement("div");
  item.className = `toast toast--${tone}`;
  item.setAttribute("role", "status");
  const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[tone]}</svg>`;
  item.innerHTML = `${icon}<div><p class="toast__title"></p><p class="toast__body"></p></div>`;
  const titleElement = item.querySelector(".toast__title");
  const bodyElement = item.querySelector(".toast__body");
  if (titleElement) titleElement.textContent = title;
  if (bodyElement) {
    if (body) bodyElement.textContent = body;
    else bodyElement.remove();
  }
  region.append(item);
  const remove = (): void => {
    item.classList.add("is-leaving");
    item.addEventListener("animationend", () => item.remove(), { once: true });
  };
  window.setTimeout(remove, duration);
  item.addEventListener("click", remove);
}
