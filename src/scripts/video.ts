/**
 * The latest video. The coin is the play button; after the press it drops onto the track under
 * the video and rolls along it, the track bending a little under it. YouTube loads only now.
 * On wide screens a playing video follows into a corner when its place scrolls away: only the
 * player's position and size change, the iframe is never moved, so it never reloads. On a phone
 * the video stays where it is.
 */
import { lerp, reducedMotion } from "./motion";

export function initVideo(root: HTMLElement): void {
  const player = root.querySelector<HTMLElement>("[data-player]");
  const slot = root.querySelector<HTMLElement>("[data-video-slot]");
  const frame = root.querySelector<HTMLElement>("[data-frame]");
  const coin = root.querySelector<HTMLButtonElement>("[data-play]");
  const track = root.querySelector<SVGSVGElement>("[data-track]");
  const rail = track?.querySelector<SVGPathElement>(".rail");
  const bar = track?.querySelector<SVGPathElement>("[data-progress]");
  const close = root.querySelector<HTMLButtonElement>("[data-video-close]");
  if (!player || !slot || !frame || !coin || !track || !rail || !bar || !close) return;

  const youtube = player.dataset.mode === "youtube";
  const src = player.dataset.src ?? "";
  const wide = matchMedia("(min-width: 64rem)");
  const reduce = reducedMotion();
  let media: HTMLVideoElement | HTMLIFrameElement | null = null;
  let mini = false;
  let inView = true;

  const label = (playing: boolean) =>
    coin.setAttribute(
      "aria-label",
      (playing ? coin.dataset.labelPause : coin.dataset.labelPlay) ?? "",
    );

  /** Progress 0..1: the coin rolls, the track sags under it. */
  const setProgress = (p: number) => {
    const hx = 6 + 668 * p;
    const sag = 6 * Math.min(1, p * 16);
    const y = 14 + sag;
    rail.setAttribute(
      "d",
      `M6 14 C${(hx * 0.55).toFixed(1)} 14 ${Math.max(6, hx - 50).toFixed(1)} ${y} ${hx.toFixed(1)} ${y} ` +
        `C${Math.min(674, hx + 50).toFixed(1)} ${y} ${lerp(hx, 674, 0.45).toFixed(1)} 14 674 14`,
    );
    bar.setAttribute(
      "d",
      `M6 14 C${(hx * 0.55).toFixed(1)} 14 ${Math.max(6, hx - 50).toFixed(1)} ${y} ${hx.toFixed(1)} ${y}`,
    );
    const px = (track.clientWidth - 12) * p;
    coin.style.translate = `${px.toFixed(1)}px ${sag}px`;
  };

  const flip = (el: HTMLElement, first: DOMRect, extra: Keyframe[] = []) => {
    if (reduce) return;
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const s = first.width / Math.max(1, last.width);
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: "0 0" },
        ...extra,
        { transform: "none", transformOrigin: "0 0" },
      ],
      { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };

  const setMini = (on: boolean) => {
    if (on === mini) return;
    const first = player.getBoundingClientRect();
    if (on) slot.style.minHeight = `${slot.offsetHeight}px`;
    mini = on;
    player.classList.toggle("mini", on);
    if (!on) slot.style.minHeight = "";
    flip(player, first);
  };

  /** A playing video follows the visitor; a paused one stays, unless it is already in the corner. */
  const playing = () =>
    media instanceof HTMLVideoElement ? !media.paused && !media.ended : media !== null;
  const follow = () => setMini(wide.matches && !inView && (mini || playing()));

  const start = () => {
    const first = coin.getBoundingClientRect();
    if (youtube) {
      const f = document.createElement("iframe");
      f.src = src;
      f.title = player.dataset.title ?? "YouTube";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      media = f;
    } else {
      const v = document.createElement("video");
      v.src = src;
      v.playsInline = true;
      v.controls = true;
      v.preload = "auto";
      v.addEventListener("timeupdate", () =>
        setProgress(v.duration ? v.currentTime / v.duration : 0),
      );
      v.addEventListener("play", () => label(true));
      v.addEventListener("pause", () => label(false));
      v.addEventListener("ended", () => setMini(false));
      media = v;
    }
    frame.append(media);
    player.classList.add("playing");
    if (youtube) {
      // The YouTube player has its own controls; the coin only marks the track.
      coin.tabIndex = -1;
      coin.setAttribute("aria-hidden", "true");
    }
    if (media instanceof HTMLVideoElement) media.play().catch(() => label(false));
    setProgress(0);
    const last = coin.getBoundingClientRect();
    if (!reduce) {
      coin.animate(
        [
          {
            transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${first.width / last.width})`,
          },
          { transform: `translate(0, -1.75rem)`, offset: 0.72 },
          { transform: "none" },
        ],
        { duration: 650, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" },
      );
    }
    follow();
  };

  const stop = () => {
    setMini(false);
    media?.remove();
    media = null;
    player.classList.remove("playing");
    coin.style.translate = "";
    coin.tabIndex = 0;
    coin.removeAttribute("aria-hidden");
    label(false);
    setProgress(0);
    rail.setAttribute("d", "M6 14 L674 14");
    bar.setAttribute("d", "M6 14 L7 14");
    coin.focus({ preventScroll: true });
  };

  coin.addEventListener("click", () => {
    if (!media) return start();
    if (media instanceof HTMLVideoElement) {
      if (media.paused) media.play().catch(() => {});
      else media.pause();
    }
  });
  close.addEventListener("click", stop);

  new IntersectionObserver(
    ([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      follow();
    },
    { threshold: 0.15 },
  ).observe(slot);
  wide.addEventListener("change", follow);
}
