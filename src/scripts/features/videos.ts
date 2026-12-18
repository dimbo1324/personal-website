import { mountAll } from "../core/dom";
import { watchInView } from "../core/loop";
import { prefersReducedMotion } from "../core/motion";

/** Muted loops play only while on screen, and never for visitors who asked for less motion. */
export function startAutoplayVideos(): void {
  mountAll<HTMLVideoElement>("video[data-autoplay-visible]", (video) => {
    if (prefersReducedMotion()) return;
    video.muted = true;
    watchInView(
      video,
      (visible) => {
        if (visible) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.15 },
    );
  });
}
