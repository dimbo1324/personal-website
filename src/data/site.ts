/** Site-wide facts: name, navigation, author. Edit here; every page reads from this file. */

export const SITE = {
  name: "Celeste",
  tagline: "Pay with a smile.",
  title: "Celeste: pay with a smile",
  description:
    "Celeste is a face payment system for Android POS terminals. The shopper looks at the camera, smiles, and the server confirms the payment. A non-commercial project at this stage.",
  /** Shown in the header and the footer. Keep it true to the project's state. */
  status: {
    label: "MVP · trial operation",
    detail: "On the test server since December 2026",
  },
  /** When the facts on this site were last checked against the project. */
  factsCheckedOn: "2026-12-18",
} as const;

export interface NavItem {
  readonly href: string;
  readonly label: string;
  /** Shown in the mobile menu under the label. */
  readonly hint: string;
}

export const NAV: readonly NavItem[] = [
  { href: "/", label: "Overview", hint: "Pay with a smile" },
  { href: "/how-it-works/", label: "How it works", hint: "One payment, step by step" },
  { href: "/security/", label: "Security", hint: "Fail closed, keep no photos" },
  { href: "/technology/", label: "Technology", hint: "Rust, Kotlin, models on CPU" },
  { href: "/film/", label: "Film", hint: "Six minutes, twelve chapters" },
  { href: "/contact/", label: "Contact", hint: "Telegram and WhatsApp" },
];

export const AUTHOR = {
  name: "Dmitrii Prikhodko",
  initials: "DP",
  role: "Industrial Automation, IIoT & Software Engineer",
  location: "Montevideo, Uruguay",
  celesteRole:
    "Designed and built Celeste end to end: the Android terminal app, the Rust services, the face pipeline, the infrastructure, the brand and the film.",
  links: [
    { label: "GitHub", href: "https://github.com/dimbo1324" },
    { label: "LinkedIn", href: "https://linkedin.com/in/dimbo1324" },
  ],
} as const;

/** True when `href` is the page at `pathname` (trailing slashes ignored). */
export function isCurrent(href: string, pathname: string): boolean {
  const clean = (value: string): string => value.replace(/\/+$/, "") || "/";
  return clean(href) === clean(pathname);
}
