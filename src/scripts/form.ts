/**
 * The form: the sheet that slides in from the right, the checks, and the honest outcome.
 * In "stub" mode nothing is sent and the visitor gets their own email app with the message
 * written; "Sent" appears only after a real answer of the service. A failed send keeps the text.
 */
import { animate, clamp, reducedMotion, spring } from "./motion";

const NAME = /^[\p{L}\p{M}][\p{L}\p{M}\s'’ʼ.·-]*$/u;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+[\d\s().-]+$/;

type Panel = "stub" | "failed" | "sent";

function check(field: HTMLElement): boolean {
  const kind = field.dataset.kind;
  const required = field.dataset.required === "true";
  if (kind === "consent") return Boolean(field.querySelector<HTMLInputElement>("input")?.checked);
  const input = field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
  const value = (input?.value ?? "").trim();
  if (!value) return !required;
  switch (kind) {
    case "name":
      return value.length <= 100 && NAME.test(value);
    case "email":
      return value.length <= 254 && EMAIL.test(value);
    case "phone": {
      const digits = value.replace(/\D/g, "").length;
      return PHONE.test(value) && digits >= 8 && digits <= 15;
    }
    case "message":
      return value.length >= 10;
    default:
      return true;
  }
}

function initForm(root: HTMLElement): void {
  const form = root.querySelector<HTMLFormElement>("[data-cf-form]");
  const head = root.querySelector<HTMLElement>("[data-cf-head]");
  const send = root.querySelector<HTMLButtonElement>("[data-cf-send]");
  const summary = root.querySelector<HTMLElement>("[data-cf-summary]");
  if (!form || !send || !summary) return;
  const fields = [...form.querySelectorAll<HTMLElement>("[data-field]")];
  const panels = Object.fromEntries(
    [...root.querySelectorAll<HTMLElement>("[data-cf-panel]")].map((p) => [p.dataset.cfPanel, p]),
  ) as Record<Panel, HTMLElement | undefined>;
  const touched = new Set<HTMLElement>();
  let tried = false;

  const mark = (field: HTMLElement, showErrors: boolean) => {
    const ok = check(field);
    const input = field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    const filled = field.dataset.kind === "consent" ? ok : Boolean(input?.value.trim());
    field.classList.toggle("valid", ok && filled && field.dataset.kind !== "consent");
    const bad = !ok && showErrors;
    field.classList.toggle("invalid", bad);
    const error = field.querySelector<HTMLElement>(".error");
    if (error) error.hidden = !bad;
    input?.setAttribute("aria-invalid", bad ? "true" : "false");
    return ok;
  };

  // After a failed try, the summary goes away as soon as everything is right.
  const refresh = () => {
    if (tried) summary.hidden = fields.every((f) => check(f));
  };

  for (const field of fields) {
    const input = field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    input?.addEventListener("input", () => {
      mark(field, tried || touched.has(field));
      refresh();
    });
    input?.addEventListener("change", () => {
      mark(field, tried || touched.has(field));
      refresh();
    });
    input?.addEventListener("blur", () => {
      if (input.value.trim() || field.dataset.kind === "consent") touched.add(field);
      mark(field, tried || touched.has(field));
    });
  }

  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? "";
  const topics = JSON.parse(root.dataset.topics ?? "{}") as Record<string, string>;
  const topic = () => (form.querySelector<HTMLInputElement>('input[name="topic"]:checked')?.value ?? "") as string;

  const mailto = () => {
    const email = root.dataset.email ?? "";
    const label = topics[topic()];
    const subject = label ? (root.dataset.subject ?? "Celeste: {topic}").replace("{topic}", label) : "Celeste";
    const familyFirst = form.querySelector('[data-field="family"]') === fields[0];
    const name = (familyFirst ? [value("family"), value("given"), value("middle")] : [value("given"), value("middle"), value("family")])
      .filter(Boolean)
      .join(" ");
    const body = [value("message"), "", name, value("org"), value("email"), value("phone")].filter((line, i) => i < 2 || line).join("\n");
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const show = (panel: Panel | null) => {
    form.hidden = panel !== null;
    if (head) head.hidden = panel === "sent";
    for (const [name, el] of Object.entries(panels)) if (el) el.hidden = name !== panel;
    if (panel) {
      for (const a of root.querySelectorAll<HTMLAnchorElement>("[data-cf-mail]")) a.href = mailto();
      panels[panel]?.querySelector<HTMLElement>("h3")?.focus();
    }
  };

  const sent = () => {
    const title = panels.sent?.querySelector<HTMLElement>("[data-cf-sent-title]");
    const text = panels.sent?.querySelector<HTMLElement>("[data-cf-sent-text]");
    const fill = (s: string) => s.replace("{given}", value("given")).replace("{family}", value("family")).replace("{email}", value("email"));
    if (title) title.textContent = fill(root.dataset.sentTitle ?? "");
    if (text) text.textContent = fill(root.dataset.sentText ?? "");
    show("sent");
    const line = panels.sent?.querySelector<SVGPathElement>("path");
    if (line && !reducedMotion()) {
      animate((t) => {
        const p = clamp(t / 1.4);
        line.setAttribute("d", `M8 40 Q356 ${(40 + 190 * spring(p, 2.2, 5)).toFixed(1)} 704 40`);
        return p < 1;
      });
    }
  };

  const busy = (on: boolean) => {
    send.setAttribute("aria-busy", on ? "true" : "false");
    send.disabled = on;
    send.textContent = (on ? send.dataset.busy : send.dataset.label) ?? "";
  };

  const submit = async () => {
    tried = true;
    const bad = fields.filter((field) => !mark(field, true));
    summary.hidden = bad.length === 0;
    if (bad.length) {
      bad[0]?.querySelector<HTMLElement>("input, textarea")?.focus();
      return;
    }
    // A hidden field that only robots fill in: nothing is sent.
    if (value("website")) return show("failed");
    if (root.dataset.live !== "true") return show("stub");

    busy(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(root.dataset.timeout) || 15000);
    try {
      const data = {
        topic: topic(),
        given: value("given"),
        family: value("family"),
        middle: value("middle"),
        organization: value("org"),
        email: value("email"),
        phone: value("phone"),
        message: value("message"),
        consent: true,
        locale: root.dataset.locale ?? "",
        page: location.pathname,
      };
      const json = root.dataset.format !== "form";
      const response = await fetch(root.dataset.endpoint ?? "", {
        method: "POST",
        headers: json ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
        body: json ? JSON.stringify(data) : new URLSearchParams(Object.entries(data).map(([k, v]) => [k, String(v)])),
        signal: controller.signal,
      });
      if (response.ok) sent();
      else show("failed");
    } catch {
      show("failed");
    } finally {
      clearTimeout(timer);
      busy(false);
    }
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    void submit();
  });
  root.querySelector("[data-cf-back]")?.addEventListener("click", () => {
    show(null);
    fields[0]?.querySelector<HTMLElement>("input")?.focus();
  });
  root.querySelector("[data-cf-retry]")?.addEventListener("click", () => {
    show(null);
    void submit();
  });
  const copy = root.querySelector<HTMLButtonElement>("[data-cf-copy]");
  copy?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(root.dataset.email ?? "");
      const label = copy.textContent;
      copy.textContent = copy.dataset.done ?? "";
      setTimeout(() => (copy.textContent = label), 2200);
    } catch {
      /* no clipboard: the address is in the side panel */
    }
  });
}

/** Choose a topic, if the opener names one. */
function chooseTopic(root: ParentNode, topic: string | undefined) {
  if (!topic) return;
  const radio = root.querySelector<HTMLInputElement>(`input[name="topic"][value="${CSS.escape(topic)}"]`);
  if (radio) radio.checked = true;
}

export function initForms(): void {
  for (const root of document.querySelectorAll<HTMLElement>("[data-contact-form]")) initForm(root);

  const sheet = document.querySelector<HTMLDialogElement>("[data-sheet]");
  const reduce = reducedMotion();
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
  let opener: HTMLElement | null = null;

  const open = (topic?: string) => {
    if (!sheet) return;
    chooseTopic(sheet, topic);
    sheet.showModal();
    sheet.querySelector<HTMLInputElement>(".cf-form:not([hidden]) .fields input")?.focus();
    if (!reduce) {
      sheet.animate([{ transform: "translateX(100%)" }, { transform: "none" }], { duration: 800, easing });
      sheet.animate([{ opacity: 0 }, { opacity: 0.5 }], { duration: 600, pseudoElement: "::backdrop" });
    }
  };

  const close = () => {
    if (!sheet?.open) return;
    const done = () => {
      sheet.close();
      opener?.focus({ preventScroll: true });
    };
    if (reduce) return done();
    sheet.animate([{ transform: "none" }, { transform: "translateX(100%)" }], { duration: 450, easing: "cubic-bezier(0.55, 0, 0.75, 0.2)" });
    const fade = sheet.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 450, pseudoElement: "::backdrop" });
    fade.finished.then(done, done);
  };

  // Links to the contact page open the sheet instead; on the contact page they lead to its form.
  document.addEventListener("click", (e) => {
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[data-open-form]");
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const topic = link.dataset.topic;
    link.closest<HTMLElement>("[popover]")?.hidePopover?.();
    if (sheet) {
      e.preventDefault();
      opener = link;
      open(topic);
      return;
    }
    const here = document.querySelector<HTMLElement>("[data-contact-form]");
    if (here && link.pathname === location.pathname) {
      e.preventDefault();
      chooseTopic(here, topic);
      here.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      here.querySelector<HTMLInputElement>(".fields input")?.focus({ preventScroll: true });
    }
  });

  sheet?.querySelector("[data-sheet-close]")?.addEventListener("click", close);
  sheet?.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  // A click on the dimmed page beside the sheet closes it.
  sheet?.addEventListener("click", (e) => {
    if (e.target === sheet) {
      const r = sheet.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) close();
    }
  });

  // The contact page: a topic in the address is already chosen.
  const topic = new URLSearchParams(location.search).get("topic");
  const pageForm = document.querySelector<HTMLElement>("main [data-contact-form]");
  if (pageForm && topic) chooseTopic(pageForm, topic);
}
