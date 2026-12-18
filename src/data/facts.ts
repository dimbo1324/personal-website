/**
 * Every figure on the site, with where it comes from. The owner's rule for Celeste: show
 * only what exists in the code and has been checked; anything not done yet is not shown
 * as done. Sources are in the celeste-pos repository unless a URL is given.
 */

export interface Stat {
  readonly value: number;
  readonly decimals?: number;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly label: string;
  readonly note: string;
}

/** The scale of the project, counted in the celeste-pos repository on 2026-12-18. */
export const SCALE: readonly Stat[] = [
  {
    value: 1080,
    suffix: "+",
    label: "commits",
    note: "1,083 in the repository history",
  },
  {
    value: 115,
    suffix: "K",
    label: "lines of Rust",
    note: "services, shared crates, CLI and tooling",
  },
  {
    value: 50,
    prefix: "≈",
    suffix: "K",
    label: "lines of Kotlin",
    note: "the Android terminal app",
  },
  {
    value: 1250,
    suffix: "+",
    label: "Rust tests",
    note: "unit and integration test functions",
  },
  {
    value: 7,
    label: "services",
    note: "plus 7 shared crates and the admin CLI",
  },
  {
    value: 40,
    label: "database migrations",
    note: "PostgreSQL 18 with row-level security",
  },
];

/** Measured performance. Each one is a measurement, not a guarantee. */
export const MEASURED: readonly Stat[] = [
  {
    value: 0.3,
    decimals: 1,
    suffix: " s",
    label: "from smile to answer",
    note: "fastest approval measured on a NEW9220 terminal: 316 ms, December 3, 2026",
  },
  {
    value: 107,
    suffix: " ms",
    label: "server face check, median",
    note: "biometric worker on synthetic frames, p50",
  },
  {
    value: 4,
    suffix: " GB",
    label: "of memory, no GPU",
    note: "the “small” server: 2 vCPU, 4 GB, no GPU; ≈0.5 GB used under load",
  },
  {
    value: 10,
    suffix: " of 10",
    label: "screen attacks stopped",
    note: "manual test, December 14, 2026: photos and videos shown on a screen",
  },
];

export interface MarketFact {
  readonly value: string;
  readonly text: string;
  readonly source: string;
  readonly href: string;
}

export const MARKET: readonly MarketFact[] = [
  {
    value: "3.5B",
    text: "people will pay with biometrics by 2030",
    source: "Goode Intelligence, 2025",
    href: "https://www.biometricupdate.com/202501/biometric-payments-to-generate-11-3b-in-revenue-for-suppliers-by-2030",
  },
  {
    value: "85%",
    text: "of shoppers in Latin America prefer biometrics to passwords when buying online",
    source: "Mastercard, 2024",
    href: "https://prnewswire.com/news-releases/85-of-latin-americans-prefer-biometric-authentication-for-online-payments-by-mastercard-302326234.html",
  },
  {
    value: "2022",
    text: "Mastercard pilots paying with a smile in Brazilian supermarkets",
    source: "Mastercard, 2022",
    href: "https://newsroom.mastercard.com/news/press/2022/may/with-a-smile-or-a-wave-paying-in-store-just-got-personal",
  },
];

/** Where the project is today (chapter 11 of the film, December 2026). */
export const TODAY = {
  working: [
    "Enrollment",
    "Face recognition",
    "Liveness",
    "Smile confirmation",
    "Payments through a bank simulator",
    "Audit log",
    "Opt-out",
  ],
  trial: "In trial operation on our test server since December 2026, with Android POS terminals.",
  tuning: "Calibrating the smile and liveness thresholds with live tests on real terminals.",
  next: "Connecting a real bank.",
} as const;
