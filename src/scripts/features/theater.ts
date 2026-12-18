import { mountAll } from "../core/dom";

/**
 * The film theater: a native modal <dialog>. A trigger says what to show:
 * - data-theater-video="/media/x.mp4" (+ data-theater-poster): a clip with sound;
 * - data-theater-youtube="<id>" (+ data-theater-start="95"): the published film;
 * - data-theater-still="<img src>" (+ data-theater-title, data-theater-text): a chapter
 *   frame while the film is not online yet.
 */
export function startTheater(): void {
  const dialog = document.querySelector<HTMLDialogElement>("dialog[data-theater]");
  const stage = dialog?.querySelector<HTMLElement>("[data-theater-stage]");
  const caption = dialog?.querySelector<HTMLElement>("[data-theater-caption]");
  if (!dialog || !stage || !caption) return;

  const close = (): void => dialog.close();
  dialog.querySelector("[data-theater-close]")?.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    stage.replaceChildren();
    caption.replaceChildren();
    document.documentElement.classList.remove("theater-open");
  });

  const setCaption = (title: string, text: string): void => {
    caption.replaceChildren();
    if (title) {
      const heading = document.createElement("p");
      heading.className = "theater__title";
      heading.textContent = title;
      caption.append(heading);
    }
    if (text) {
      const body = document.createElement("p");
      body.className = "theater__text";
      body.textContent = text;
      caption.append(body);
    }
  };

  mountAll("[data-theater-open]", (trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const { theaterVideo, theaterPoster, theaterYoutube, theaterStart, theaterStill } = trigger.dataset;
      stage.replaceChildren();
      if (theaterYoutube) {
        const frame = document.createElement("iframe");
        const start = Number(theaterStart) || 0;
        frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(theaterYoutube)}?autoplay=1&rel=0&start=${start}`;
        frame.title = "Celeste film";
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        stage.append(frame);
      } else if (theaterVideo) {
        const video = document.createElement("video");
        video.src = theaterVideo;
        if (theaterPoster) video.poster = theaterPoster;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        stage.append(video);
      } else if (theaterStill) {
        const image = document.createElement("img");
        image.src = theaterStill;
        image.alt = trigger.dataset.theaterTitle ?? "";
        stage.append(image);
      }
      setCaption(trigger.dataset.theaterTitle ?? "", trigger.dataset.theaterText ?? "");
      document.documentElement.classList.add("theater-open");
      dialog.showModal();
    });
  });
}
