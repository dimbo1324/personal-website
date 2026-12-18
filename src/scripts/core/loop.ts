/**
 * A requestAnimationFrame loop that can be started and stopped. `runWhileVisible` keeps it
 * running only while its element is on screen and the tab is visible, so an animation off
 * screen costs nothing.
 */
export class Loop {
  readonly #tick: (dt: number, time: number) => void;
  #frame = 0;
  #running = false;
  #last = 0;
  #time = 0;

  constructor(tick: (dt: number, time: number) => void) {
    this.#tick = tick;
  }

  get running(): boolean {
    return this.#running;
  }

  start(): void {
    if (this.#running) return;
    this.#running = true;
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#step);
  }

  stop(): void {
    this.#running = false;
    cancelAnimationFrame(this.#frame);
  }

  readonly #step = (now: number): void => {
    if (!this.#running) return;
    const dt = Math.min(0.05, (now - this.#last) / 1000);
    this.#last = now;
    this.#time += dt;
    this.#tick(dt, this.#time);
    this.#frame = requestAnimationFrame(this.#step);
  };
}

export function runWhileVisible(
  element: Element,
  loop: Loop,
  rootMargin = "120px",
): () => void {
  let inView = false;
  const update = (): void => {
    if (inView && !document.hidden) loop.start();
    else loop.stop();
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) inView = entry.isIntersecting;
      update();
    },
    { rootMargin },
  );
  observer.observe(element);
  document.addEventListener("visibilitychange", update);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
    loop.stop();
  };
}

/** Calls `callback` the first time `element` scrolls into view. */
export function onceInView(
  element: Element,
  callback: () => void,
  options: IntersectionObserverInit = { threshold: 0.25 },
): void {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      callback();
    }
  }, options);
  observer.observe(element);
}

/** Calls `onChange(true|false)` whenever `element` enters or leaves the view. */
export function watchInView(
  element: Element,
  onChange: (visible: boolean) => void,
  options: IntersectionObserverInit = { threshold: 0.2 },
): () => void {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) onChange(entry.isIntersecting);
  }, options);
  observer.observe(element);
  return () => observer.disconnect();
}
