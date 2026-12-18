/**
 * Contact channels. The site has no backend: a message opens Telegram or WhatsApp on the
 * visitor's device with the text already typed in.
 *
 * Each channel has a mode:
 * - "stub": the interface works, but nothing is sent; the visitor sees an honest
 *   "not connected yet" notice. The default until the channels are connected.
 * - "live": opens the real chat. Needs `username` (Telegram, without "@") or `phone`
 *   (WhatsApp, international format, digits only, e.g. "59899123456").
 * - "off": the channel is hidden.
 *
 * To go live, fill in the handle and switch the mode; nothing else changes.
 */

export type ChannelMode = "stub" | "live" | "off";

export interface TelegramConfig {
  readonly mode: ChannelMode;
  readonly username: string;
}

export interface WhatsAppConfig {
  readonly mode: ChannelMode;
  readonly phone: string;
}

export const TELEGRAM: TelegramConfig = {
  mode: "stub",
  username: "",
};

export const WHATSAPP: WhatsAppConfig = {
  mode: "stub",
  phone: "",
};

export interface Topic {
  readonly id: string;
  readonly label: string;
  /** The first line of the message the visitor sends. */
  readonly opener: string;
}

export const TOPICS: readonly Topic[] = [
  { id: "tech", label: "The technology", opener: "Hi! I have a question about how Celeste works." },
  { id: "bank", label: "A bank or a terminal", opener: "Hi! I would like to talk about Celeste for a bank or a POS network." },
  { id: "hire", label: "Working with the engineer", opener: "Hi Dmitrii! I saw Celeste and would like to talk about working together." },
  { id: "film", label: "The film", opener: "Hi! I watched the Celeste film and have a question." },
  { id: "other", label: "Something else", opener: "Hi! I have a question about Celeste." },
];

export const MESSAGE_LIMIT = 600;
