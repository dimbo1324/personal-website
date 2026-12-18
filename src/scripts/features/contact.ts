import { mountAll } from "../core/dom";
import { resolveChannel, telegramLink, whatsappLink } from "../../lib/channels";
import { MESSAGE_LIMIT, TELEGRAM, TOPICS, WHATSAPP } from "../../data/contact";
import { toast } from "./toast";

/**
 * The message composer: a topic, an optional name and the message. The preview bubble
 * shows exactly what will be sent. "Send" opens Telegram or WhatsApp with the text typed
 * in; a channel in stub mode says honestly that nothing was sent. The draft survives a
 * reload (localStorage), and nothing leaves the browser until the visitor sends it.
 */

const DRAFT_KEY = "celeste.contact.draft";

interface Draft {
  topic: string;
  name: string;
  message: string;
}

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* storage unavailable: the draft just isn't kept */
  }
}

function compose(draft: Draft): string {
  const topic = TOPICS.find((item) => item.id === draft.topic) ?? TOPICS[0];
  const lines = [topic?.opener ?? ""];
  if (draft.message.trim()) lines.push("", draft.message.trim());
  if (draft.name.trim()) lines.push("", `${draft.name.trim()}`);
  return lines.join("\n");
}

export function startContact(): void {
  mountAll("[data-composer]", (root) => {
    const form = root.querySelector<HTMLFormElement>("form");
    const nameInput = root.querySelector<HTMLInputElement>("[name=name]");
    const messageInput = root.querySelector<HTMLTextAreaElement>("[name=message]");
    const counter = root.querySelector<HTMLElement>("[data-counter]");
    const preview = root.querySelector<HTMLElement>("[data-preview]");
    const time = root.querySelector<HTMLElement>("[data-preview-time]");
    const topics = [...root.querySelectorAll<HTMLInputElement>("[name=topic]")];
    if (!form || !nameInput || !messageInput || !preview) return;

    const saved = readDraft();
    if (saved) {
      nameInput.value = saved.name;
      messageInput.value = saved.message;
      for (const radio of topics) radio.checked = radio.value === saved.topic;
    }
    if (!topics.some((radio) => radio.checked) && topics[0]) topics[0].checked = true;

    const current = (): Draft => ({
      topic: topics.find((radio) => radio.checked)?.value ?? TOPICS[0]?.id ?? "",
      name: nameInput.value,
      message: messageInput.value.slice(0, MESSAGE_LIMIT),
    });

    const update = (): void => {
      const draft = current();
      preview.textContent = compose(draft);
      if (counter) {
        counter.textContent = `${draft.message.length} / ${MESSAGE_LIMIT}`;
        counter.classList.toggle("is-near", draft.message.length > MESSAGE_LIMIT * 0.9);
      }
      writeDraft(draft);
    };

    if (time) {
      time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    form.addEventListener("input", update);
    form.addEventListener("submit", (event) => event.preventDefault());
    update();

    for (const button of root.querySelectorAll<HTMLButtonElement>("[data-send]")) {
      button.addEventListener("click", () => {
        const text = compose(current());
        const channel = button.dataset.send;
        const state =
          channel === "telegram"
            ? resolveChannel(TELEGRAM.mode, telegramLink(TELEGRAM.username, text))
            : resolveChannel(WHATSAPP.mode, whatsappLink(WHATSAPP.phone, text));
        const label = channel === "telegram" ? "Telegram" : "WhatsApp";
        if (state.kind === "link") {
          window.open(state.href, "_blank", "noopener,noreferrer");
          toast({ title: `Opening ${label}`, body: "Your message is typed in; press send there.", tone: "success" });
          return;
        }
        button.classList.remove("is-shaking");
        void button.offsetWidth;
        button.classList.add("is-shaking");
        toast({
          title: `${label} is not connected yet`,
          body: "This is a demo of the form: nothing was sent. Your draft is kept in this browser.",
          tone: "warning",
        });
      });
    }

    root.querySelector("[data-copy]")?.addEventListener("click", () => {
      const text = compose(current());
      navigator.clipboard
        ?.writeText(text)
        .then(() => toast({ title: "Copied", body: "The message is on your clipboard.", tone: "success" }))
        .catch(() => toast({ title: "Copy failed", body: "Select the preview and copy it by hand." }));
    });

    root.querySelector("[data-clear]")?.addEventListener("click", () => {
      nameInput.value = "";
      messageInput.value = "";
      if (topics[0]) topics[0].checked = true;
      update();
    });
  });

  // Channel cards: a live channel is a link; a stub explains itself on click.
  mountAll<HTMLAnchorElement>("[data-channel]", (card) => {
    const channel = card.dataset.channel;
    const state =
      channel === "telegram"
        ? resolveChannel(TELEGRAM.mode, telegramLink(TELEGRAM.username))
        : resolveChannel(WHATSAPP.mode, whatsappLink(WHATSAPP.phone));
    if (state.kind === "link") {
      card.href = state.href;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      return;
    }
    card.addEventListener("click", (event) => {
      event.preventDefault();
      toast({
        title: `${channel === "telegram" ? "Telegram" : "WhatsApp"} is not connected yet`,
        body: "The channel is being set up. Write your message below in the meantime.",
        tone: "warning",
      });
      document.querySelector("#composer")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}
