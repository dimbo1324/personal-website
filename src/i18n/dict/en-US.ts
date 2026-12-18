/**
 * English (US): the reference dictionary. Every other language has the same keys.
 *
 * Markup inside strings: `**bold**`, `{name}` for a value formatted by the page (numbers and
 * dates go through Intl), `\n` for a line break in a big heading.
 */
const en = {
  meta: {
    siteName: "Celeste",
    pages: {
      home: {
        title: "Celeste: pay with a smile",
        description:
          "Celeste lets people pay at the counter with their face and a smile. A working prototype with a Rust server, built by one independent developer in Montevideo.",
      },
      how: {
        title: "How it works · Celeste",
        description:
          "One payment, start to finish: the counter, the terminal, the server and the bank, and the three questions the server asks before it says yes.",
      },
      security: {
        title: "Security · Celeste",
        description:
          "Try to fool Celeste with a photo, a face without a smile or an empty account, and see what happens to your face on the server.",
      },
      inside: {
        title: "Inside · Celeste",
        description:
          "The server is Rust, end to end. What Celeste is made of and what you need to run it.",
      },
      contact: {
        title: "Say hello · Celeste",
        description:
          "Write to Dmitrii Prikhodko about investing in Celeste, building it into your product, or work.",
      },
      notFound: {
        title: "Page not found · Celeste",
        description: "There is no page at this address.",
      },
    },
  },

  a11y: {
    skip: "Skip to content",
    home: "Celeste, home page",
    mainNav: "Main",
    menuOpen: "Open the menu",
    menuClose: "Close the menu",
    language: "Language: {name}",
    themeToDark: "Switch to the dark theme",
    themeToLight: "Switch to the light theme",
  },

  nav: {
    home: "Home",
    how: "How it works",
    security: "Security",
    inside: "Inside",
  },
  cta: "Get in touch",
  theme: {
    light: "Light",
    dark: "Dark",
  },

  hero: {
    title: ["No\u00a0card. No\u00a0phone.", "Just a\u00a0smile."],
    sub: "Celeste lets people pay at the counter with their face and a smile. A working prototype with a Rust server, built by one independent developer.",
    hint: "Pull the line down",
    handle: "Pull the line down: pay with a smile",
    paid: "Paid. That’s the whole idea.",
    replay: "Back to night: play it again",
  },

  rust: {
    title: "Written in\u00a0Rust.",
    lead: "Rust is a modern language that is both safe and fast. It is the main language of Celeste, and the whole server is written in it.",
    figures: "{lines} lines. More than {tests} tests. Two CPU cores and no graphics card.",
    figure: "A sample of Rust written for this page, not the Celeste source code",
    comments: {
      about: "**Rust** is a modern, safe and fast language.",
      sample: "A sample for this page, not the Celeste source.",
      fast: "**Fast**: machine code, no garbage collector, no pauses.",
      safe: "**Safe**: no null, no data races, no use after free.",
      modern: "**Modern**: async, strong types, one tool for everything.",
      compiler: "The compiler makes us handle every outcome.",
    },
    output: {
      paid: "Paid.",
      bye: "Have a nice day.",
    },
  },

  steps: {
    label: "How a payment goes, in three steps",
    items: [
      { title: "Look.", text: "The terminal finds your face. Nothing is charged yet." },
      { title: "Smile.", text: "Your smile is the yes. The server compares it with your calm face." },
      { title: "Paid.", text: "The cashier sees the result. You take your coffee." },
    ],
  },

  doubt: {
    title: "Any doubt means no.",
    text: "If a check fails, takes too long or isn’t sure, nothing is charged. The customer simply pays another way.",
    rows: [
      { case: "A real customer, smiling", result: "Paid" },
      { case: "A photo on a phone screen", result: "Not a live person" },
      { case: "A known face, no smile", result: "Not charged" },
      { case: "A smile, but not enough money", result: "Declined by the bank" },
    ],
  },

  facts: {
    statement: "The quickest payment so far took\n**{seconds} seconds** from smile to answer.",
    note: "Measured on a terminal with our test server on {date}: {ms} ms. It is the best result, not a promise.",
    status: [
      {
        title: "Works today",
        text: "Turning it on, recognizing a face, checking the smile, paying through a bank simulator.",
      },
      {
        title: "Being tuned",
        text: "Dark rooms and strong backlight, on real terminals in trial use since {month}.",
      },
      { title: "Next", text: "A first real bank. Celeste is non-commercial until then." },
    ],
  },

  video: {
    title: "Latest video",
    text: "The newest upload from the Celeste channel is always here. Press play, and it stays with you while you scroll.",
    textClip:
      "A fragment of the Celeste film. When the channel publishes, its newest video plays right here, and it stays with you while you scroll.",
    open: "Open on YouTube",
    play: "Play the video",
    pause: "Pause the video",
    close: "Close the small player",
    cover: "The Celeste emblem in a face frame, the cover of the video",
  },

  people: {
    title: "Who I’d like to meet",
    cards: [
      {
        title: "Investors",
        text: "To take Celeste from a working prototype to its first real bank.",
        go: "Talk about investing",
      },
      {
        title: "Banks, fintechs and terminal makers",
        text: "To build paying with a smile into your own product, under your own name.",
        go: "Talk about integration",
      },
      {
        title: "Employers",
        text: "To bring the engineer who built all of this onto your team.",
        go: "Talk about work",
      },
    ],
  },

  me: {
    title: "Hi, I’m Dmitrii.",
    text: "I’m a free, independent software and automation engineer, and I’m open to work. I live in Montevideo and build Celeste on my own.",
    cv: "Read my CV",
    photo: "Dmitrii Prikhodko",
    turn: "Dmitrii turns to you",
    facts: [
      {
        title: "Engineering",
        text: "More than five years in oil and gas, nuclear and thermal power: automation, industrial IoT, digital twins.",
      },
      {
        title: "Languages of code",
        text: "C++ and Python. Three months with Rust: I see it as my new language in place of C++.",
      },
      {
        title: "Education",
        text: "Master’s degree in thermal power engineering, with honors. C++ developer diploma, 2025.",
      },
    ],
  },

  footer: {
    title: "Built in Montevideo by one developer.",
    text: "The Rust server, the Android app and the brand are all the work of Dmitrii Prikhodko. In Spanish, celeste means sky blue.",
    contacts: "Contacts",
    email: "Email",
    telegram: "Telegram",
    youtube: "YouTube",
    linkedin: "LinkedIn",
    fine: "A non-commercial project, {month}",
    place: "Montevideo, Uruguay, UTC−3",
  },

  soon: {
    title: "This page is on its way.",
    text: "It arrives in the next stage of the work.",
    back: "Back to the home page",
  },
};

export default en;
