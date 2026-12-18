/**
 * The "Latest video" player.
 *
 * - "clip": a fragment of the Celeste film served by the site itself. The default while the
 *   YouTube channel has no uploads (December 2026).
 * - "youtube": the channel's newest upload through its uploads playlist, no server and no key.
 *   The YouTube player loads only after a press on the coin.
 *
 * Switch `mode` to "youtube" once the channel has a video; nothing else changes.
 */
export type VideoMode = "clip" | "youtube";

export const VIDEO = {
  mode: "clip" as VideoMode,
  channelUrl: "https://www.youtube.com/@celeste-pay",
  channelId: "UCcF9AimsgH37SmzZlklqDEA",
  /** The uploads playlist is the channel id with UC replaced by UU. */
  embedUrl: "https://www.youtube-nocookie.com/embed/videoseries?list=UUcF9AimsgH37SmzZlklqDEA",
  clip: "/media/celeste-fragment.mp4",
} as const;
