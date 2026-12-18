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

  soon: {
    title: "This page is on its way.",
    text: "It arrives in the next stage of the work.",
    back: "Back to the home page",
  },
};

export default en;
