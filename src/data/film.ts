import type { ImageMetadata } from "astro";
import s006 from "../assets/film/s006.webp";
import s025 from "../assets/film/s025.webp";
import s045 from "../assets/film/s045.webp";
import s075 from "../assets/film/s075.webp";
import s135 from "../assets/film/s135.webp";
import s160 from "../assets/film/s160.webp";
import s200 from "../assets/film/s200.webp";
import s242 from "../assets/film/s242.webp";
import s255 from "../assets/film/s255.webp";
import s290 from "../assets/film/s290.webp";
import s320 from "../assets/film/s320.webp";
import s350 from "../assets/film/s350.webp";
import s370 from "../assets/film/s370.webp";

export interface Chapter {
  readonly time: string;
  /** Start in seconds, for jumping inside the film once it is online. */
  readonly start: number;
  readonly title: string;
  readonly text: string;
  readonly still: ImageMetadata;
}

/**
 * The Celeste film (v2 with sound, 6:20, 1920 × 1080, 60 fps, December 2026).
 * The full film is not on the site: it is too heavy for static hosting. Set `youtubeId`
 * when it is published, and the film page plays it, chapter by chapter.
 */
export const FILM = {
  title: "Celeste: pay with your face and a smile",
  youtubeId: "",
  meta: ["6:20", "12 chapters", "1080p · 60 fps", "Original score"],
  teaser: {
    src: "/media/celeste-teaser-loop.mp4",
    poster: "/media/celeste-teaser-poster.webp",
  },
  opening: {
    src: "/media/celeste-opening.mp4",
    poster: "/media/celeste-teaser-poster.webp",
    length: "0:35",
  },
  finale: s370,
} as const;

export const CHAPTERS: readonly Chapter[] = [
  { time: "0:00", start: 0, title: "Pay with a smile", text: "No card. No phone. Just a smile.", still: s006 },
  { time: "0:12", start: 12, title: "Meet Celeste", text: "Face payments for Android POS terminals: look at the camera, smile, paid.", still: s025 },
  { time: "0:35", start: 35, title: "The idea", text: "Card, wallet, phone: you don't need them to pay. Your face is always with you.", still: s045 },
  { time: "0:55", start: 55, title: "At the checkout", text: "The cashier enters the amount, the shopper looks and smiles, the server decides.", still: s075 },
  { time: "1:35", start: 95, title: "One payment, step by step", text: "Mutual TLS, single-use requests, the face checks, the payment bridge, the audit log.", still: s135 },
  { time: "2:25", start: 145, title: "Why a smile", text: "Looking is not paying: the server compares the smile with the calm face.", still: s160 },
  { time: "2:55", start: 175, title: "Security", text: "Four checks on every payment. A photo or a video on a screen fails liveness.", still: s200 },
  { time: "3:35", start: 215, title: "Privacy", text: "Frames live in memory, a face becomes a template, the audit log is tamper-evident.", still: s242 },
  { time: "4:05", start: 245, title: "Enrollment and opting out", text: "Turn it on in online banking or at the terminal. Turn it off any time.", still: s255 },
  { time: "4:40", start: 280, title: "Deployment", text: "Docker on a small Linux server, open-source components, the bank's own look.", still: s290 },
  { time: "5:10", start: 310, title: "Where the project is today", text: "What works, the trial operation, the tuning, and what comes next.", still: s320 },
  { time: "5:40", start: 340, title: "The market", text: "The world is moving to biometrics. Then the finale: pay with a smile.", still: s350 },
];

/** How the film was made: every step is code or a checked fact. */
export const MAKING = [
  { title: "Facts first", text: "A fact table checked against the code: every line of the film points to one." },
  { title: "Storyboard", text: "Twelve chapters, sketched and timed before a single frame was rendered." },
  { title: "3D in Blender", text: "The terminal and the laptop modelled and lit in Cycles, without brands." },
  { title: "Scenes in code", text: "Python and Skia draw every chapter: diagrams, screens, the living camera." },
  { title: "Render", text: "1920 × 1080 at 60 fps: 22,800 frames, checked frame by frame." },
  { title: "Score and sound", text: "An original piano-led score in MuseScore, sound design and a final mix." },
] as const;
