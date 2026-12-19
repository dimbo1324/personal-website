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
    facts: ["{lines} lines of Rust", "More than {tests} tests", "Two CPU cores, no graphics card"],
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
      {
        title: "Smile.",
        text: "Your smile is the yes. The server compares it with your calm face.",
      },
      { title: "Paid.", text: "The cashier sees the result. You take your coffee." },
    ],
    camera: "Pay with your own smile",
    drawn: "Or try a drawn terminal",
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
    text: "The newest upload from the Celeste channel is always here.",
    textClip:
      "A fragment of the Celeste film. When the channel publishes, its newest video plays right here.",
    follow: "Press play, and it stays with you while you scroll.",
    open: "Open on YouTube",
    play: "Play the video",
    pause: "Pause the video",
    close: "Close the small player",
    cover: "A Celeste terminal taking one payment after another, the cover of the video",
    seek: "Move through the video",
    full: "Full screen",
    more: "More",
    speed: "Speed",
    again: "Repeat",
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

  gallery: {
    title: "Behind the smile",
    text: "The counter, the code and the city where Celeste is made. For now the photos come from Unsplash; mine will replace them soon.",
    open: "Open the picture: {title}",
    prev: "Previous picture",
    next: "Next picture",
    close: "Close the picture",
    counter: "{n} of {all}",
    items: [
      { title: "The terminal", alt: "A card held out to a terminal over a cup of coffee" },
      { title: "The workplace", alt: "Screens of code in neon light" },
      { title: "The smile", alt: "A neon smiley on a brick wall" },
      { title: "At the counter", alt: "The wooden counter of a small coffee shop" },
      { title: "The rambla", alt: "The waterfront of Montevideo, right by the water" },
      { title: "Palacio Salvo", alt: "The tower of Palacio Salvo in the centre of Montevideo" },
      { title: "Late evening", alt: "A laptop with code on a wooden desk at night" },
      { title: "Montevideo", alt: "Big white letters, Montevideo, above the bay" },
    ],
  },

  terminal: {
    demo: "DEMO",
    amount: "Amount",
    total: "Total to pay",
    erase: "Erase the last digit",
    charge: "Pay with a smile",
    again: "New payment",
    retry: "Try again",
    checks: ["Distance", "Light", "Calm face", "Smile"],
    say: {
      look: "Look at the camera",
      lookHint: "Put your face inside the oval",
      smile: "Smile to pay",
      smileHint: "Pull the line down",
      smileHintCamera: "A real one is best",
      smileHintNone: "No camera, so press the button",
      check: "Checking…",
      checkHint: "The server does this on a real terminal",
      paid: "Paid",
      paidNote: "An imitation: no money has moved",
      refused: "Not charged",
      refusedText: "No smile, no payment. Looking isn’t paying.",
      loading: "One moment, the camera is waking up",
      noFace: "I can’t see a face yet",
      closer: "Come a little closer",
      dark: "It is too dark here",
      calm: "First a calm face, please",
    },
    receipt: {
      demo: "DEMO, NOT A RECEIPT",
      sum: "AMOUNT",
      smile: "SMILE",
      yes: "YES",
      note: "NO MONEY HAS MOVED",
    },
    try: {
      title: "Try it yourself",
      text: "This terminal works like the real one, only it is drawn. Type an amount, look, smile.",
      steps: [
        "Type any amount and press “Pay with a smile”.",
        "The terminal looks for a face: not too far, enough light, calm.",
        "Now the smile. Pull the line on the screen down, or press the button.",
        "The answer. With a smile the paper comes out, without one nothing is charged.",
      ],
      smile: "Smile",
      noSmile: "Don’t smile",
      note: "The checks here are slowed down so you can see them. The best real result so far is {seconds} seconds.",
    },
    mode: {
      name: "Terminal mode",
      title: "Pay with your own smile",
      offer:
        "Turn this phone or computer into a Celeste terminal: your camera, your smile, no sign-up.",
      open: "Open the terminal",
      text: "Type an amount, press the button and smile at the camera.",
      privacy:
        "This is an imitation: nobody is recognized and no money moves. The camera is read only on this device, the picture is not kept and not sent.",
      short: "An imitation. The picture stays on this device.",
      smile: "Smile without a camera",
      close: "Leave the terminal mode",
    },
  },

  journal: {
    title: "Journal",
    text: "What was done and when. The dates come from the history of the code, not from memory.",
    link: "The journal of the project",
    entries: [
      {
        title: "This site",
        text: "Built by the same developer: one line that smiles, in two languages for now.",
      },
      {
        title: "Trial operation",
        text: "Celeste runs on real terminals with the test server and a bank simulator.",
      },
      {
        title: "The server judges the smile",
        text: "It reads a short series of frames and compares them with the calm face. Without a smile nothing is charged.",
      },
      {
        title: "The name Celeste",
        text: "The project got its name and its emblem, a capybara in a face frame.",
      },
      {
        title: "A small server is enough",
        text: "Everything fits on {cores} cores and {memory} GB, without a graphics card.",
      },
      {
        title: "{ms} milliseconds",
        text: "The quickest payment so far, measured on a terminal from the smile to the answer.",
      },
      {
        title: "A bank simulator with accounts",
        text: "Test customers got balances, so a payment can also be declined for lack of money.",
      },
      {
        title: "Consent on the terminal",
        text: "A customer turns Celeste on at the counter and agrees to it first.",
      },
      {
        title: "The server in Rust",
        text: "The gateway, the face service and the audit log: the first three services.",
      },
      {
        title: "The first commit",
        text: "The Android app of the terminal. Everything started here.",
      },
    ],
  },

  motion: {
    less: "Less motion",
    more: "Bring the motion back",
  },

  leave: {
    opening: "Opening {name}",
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

  closing: {
    next: "Next",
    pages: {
      home: "Home",
      how: "How it works",
      security: "Security",
      inside: "Inside",
      contact: "Say hello",
    },
  },

  how: {
    title: "One payment,\nstart to finish.",
    routeLabel: "The path of one payment",
    stops: [
      { title: "Counter", text: "The cashier enters the amount and asks you to look." },
      { title: "Terminal", text: "It finds your face, films the smile and sends both, encrypted." },
      { title: "Server", text: "It checks everything. Only the server says yes." },
      { title: "Bank", text: "It moves the money. Today that’s a simulator." },
    ],
    asksTitle: "The server asks three questions",
    asks: [
      { q: "Is it a live person?", a: "A photo or a video on a screen doesn’t pass." },
      { q: "Who is it?", a: "The face is compared with people who turned Celeste on." },
      {
        q: "Did they smile?",
        a: "The smile is read across several frames, against the calm face.",
      },
    ],
    asksEnd: "Three times yes, and the payment goes to the bank.",
    onoffTitle: "On when you want it. Off just as easily.",
    onoffText:
      "You turn Celeste on once, with your consent. Turn it off, and the numbers that describe your face are deleted.",
    toggle: "Celeste for this customer",
  },

  security: {
    title: "Try to fool it.",
    tryLabel: "Who stands at the terminal",
    tries: ["A real customer", "A photo on a screen", "No smile", "Not enough money"],
    gates: ["Live person", "Known customer", "Smile", "Enough money"],
    hints: [
      "Not a photo or a video on a screen",
      "A face that turned Celeste on",
      "Read across several frames",
      "The bank approves the amount",
    ],
    verdicts: [
      "Paid.",
      "Stopped. A screen isn’t a person.",
      "Not charged. Looking isn’t paying.",
      "Declined. The bank said no.",
    ],
    faceTitle: "What happens to your face",
    face: [
      { lead: "A picture.", text: "The server finds the face in it." },
      { lead: "{n} numbers.", text: "This is all it needs to recognize you." },
      { lead: "No name.", text: "The numbers sit under an ID, apart from your details." },
    ],
    faceLabel: "A face becomes numbers under an ID",
  },

  inside: {
    title: "The server is Rust,\nend to end.",
    rust: "Rust, {lines} lines",
    rustNote: "seven services, tools and tests",
    kotlin: "Kotlin, {lines} lines",
    kotlinNote: "the Android app on the terminal",
    partsTitle: "What it’s made of",
    parts: [
      {
        name: "Terminal app",
        what: "Takes the amount, finds the face, films the smile",
        tech: "Kotlin, Android {android} and newer",
      },
      {
        name: "Gateway",
        what: "The only door in. Every request is encrypted and used once",
        tech: "Rust, mutual TLS",
      },
      {
        name: "Four services",
        what: "Faces, customers, payments and the audit log",
        tech: "Rust, Tokio, NATS",
      },
      {
        name: "Storage",
        what: "Details and face numbers are kept apart",
        tech: "PostgreSQL, Qdrant",
      },
    ],
    needTitle: "What you need to run it",
    need: "A small server with **{cores}\u00a0cores and {memory}\u00a0GB**. Terminals on **Android\u00a0{android}** or newer. A connection to your bank.",
    needNote:
      "No certificates and no accuracy percentages yet. When they exist, they’ll be on this page.",
  },

  form: {
    title: "Say hello.",
    intro: "Tell me what you need. English or Russian is best, and I’m learning Spanish.",
    topic: "What about (optional)",
    topics: {
      invest: "Investing",
      integrate: "Integration",
      work: "Work",
      other: "Something else",
    },
    given: "Given name",
    family: "Family name",
    middle: "Middle name or patronymic (optional)",
    org: "Organization (optional)",
    email: "Email",
    phone: "Phone (optional)",
    phoneHint: "International format, starting with + and the country code",
    message: "What would you like to solve?",
    consent: "You can use these details to reply to me.",
    send: "Send",
    sending: "Sending…",
    errors: {
      given: "Write your given name. Any alphabet is fine, with hyphens, apostrophes or spaces.",
      family: "Write your family name. Any alphabet is fine, with hyphens, apostrophes or spaces.",
      middle: "Use letters only here, with hyphens, apostrophes or spaces if needed.",
      email: "Write an email address I can answer, like name@example.com.",
      phone: "Start with + and the country code, then the number: 8 to 15 digits in all.",
      message: "Tell me a little more: a sentence or two is enough.",
      consent: "Tick this so I can write back to you.",
      summary: "A few fields need a look: see the notes under them.",
    },
    stub: {
      title: "The form isn’t connected yet.",
      text: "Nothing has been sent. You can send your message from your own email app.",
      ready: "The letter opens with the text already written.",
      mail: "Open in my email app",
      copy: "Copy my text",
      copied: "Copied",
      back: "Back to the form",
    },
    failed: {
      title: "The message didn’t go through.",
      text: "Your text is still here. Try once more, or send it from your email app.",
      retry: "Try again",
      mail: "Open in my email app",
    },
    sent: {
      title: "Sent. Thank you, {given}.",
      text: "Dmitrii will write back to {email}.",
    },
    mailSubject: "Celeste: {topic}",
    mailLong:
      "Your message is too long for a mail link, so the button copies it: paste it into the letter that opens.",
    mailPaste: "(Paste your message here: it has just been copied.)",
    noscript: "This form needs JavaScript. Write to me directly:",
    open: "Open the form",
    close: "Close the form",
    side: {
      email: "Email",
      linkedin: "LinkedIn",
      youtube: "YouTube",
      channel: "Telegram channel",
      scan: "Scan to open the channel",
      chat: "Chat, opening soon",
      telegram: "Telegram",
      whatsapp: "WhatsApp",
    },
  },

  notFound: {
    title: "Nothing here.",
    text: "There is no page at this address. A flat line means no.",
    home: "Back to the home page",
  },
};

export default en;
