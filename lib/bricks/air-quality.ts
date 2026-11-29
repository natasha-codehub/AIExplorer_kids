import type { Brick } from "./types";

const airQuality: Brick = {
  id: "air-quality",
  week: 1,
  shelf: "school",
  caseNo: "02",
  mapKind: "CASE FILE",
  mapTitle: "Will it be safe to play outside tomorrow?",
  toolWord: "guesser",
  gated: true,

  caseFile: {
    sparkLine: "Case file 02. Let's investigate.",
    picture: "school",
    video: { src: "/videos/case-02.mp4", poster: "/videos/case-02-poster.jpg" },
    paragraphs: [
      "Meera's school has sports day tomorrow. She is looking forward to it. She has practised her race for weeks.",
      "Last year, sports day was cancelled. The air was too smoky to run.",
      "Her dad checks an app. It says: 'Air quality tomorrow: Bad'.",
    ],
    question: "Does that make you wonder? Tomorrow has not happened yet. So how can a weather app guess tomorrow's air quality?",
    guessTitle: "How did the app guess?",
    guesses: ["It can see the future", "It looks at past days like today"],
    guessReply: "Good guess. Let's build it and find out.",
    explain: {
      title: "So what was the app doing?",
      highlight: "forecaster",
      lines: [
        "The weather app has a helper called a forecaster. It can't see the future.",
        "But it remembers lots of past days: how windy it was, how smoky, how busy the roads were.",
        "It looks for patterns: days like this one usually lead to air like that.",
        "How does it make a good guess? Let's build one and find out.",
      ],
    },
  },

  prototype: {
    mode: "preset",
    items: [
      { id: "wind", name: "Wind", short: "Wind" },
      { id: "smoke", name: "Smoke", short: "Smoke" },
      { id: "traffic", name: "Traffic", short: "Traffic" },
    ],
    legend: "For wind, smoke and traffic: 1 means very little, 5 means a lot.",
    meLabel: "Today",
    me: { wind: 1, smoke: 4, traffic: 4 },
    rows: [
      { id: "mon", label: "Mon", initial: "M", color: "#DDD0FD", values: { wind: 4, smoke: 1, traffic: 3 }, answer: { name: "Clean" } },
      { id: "tue", label: "Tue", initial: "T", color: "#E4F4A8", values: { wind: 1, smoke: 5, traffic: 4 }, answer: { name: "Bad" } },
      { id: "wed", label: "Wed", initial: "W", color: "#FFE48A", values: { wind: 3, smoke: 3, traffic: 2 }, answer: { name: "Okay" } },
      { id: "thu", label: "Thu", initial: "T", color: "#F9C9DF", values: { wind: 2, smoke: 2, traffic: 5 }, answer: { name: "Okay" } },
    ],
    sparkIntro: "Imagine these are weather notes from 4 past days. Today has no wind, lots of smoke and lots of traffic.",
    sparkFound: "You did what the weather app does when it predicts air quality!",
    compareLine: "Your job: find the past day that looks most like today. What happened after that day is your guess for tomorrow.",
    showDiffCta: "Count the differences",
    rowWord: "day",
    pickPrompt: "Which day is most like today? Tap the day with the smallest difference.",
    saysLabel: "YOUR GUESSER SAYS: AIR TOMORROW WILL BE",
    saysTitle: (a) => a,
    saysWhy: (m, a) => `${m} is most like today. The day after ${m}, the air was ${a.toLowerCase()}.`,
    patternBold: "You found a pattern.",
    patternLine: "Days like today often lead to air like that. That's how weather apps guess air quality too.",
  },

  test: {
    sparkLine: "Let's try to break it. On purpose.",
    newcomer: {
      id: "rush",
      label: "Rushed note",
      initial: "R",
      color: "#FFE48A",
      values: { wind: null, smoke: null, traffic: 4 },
      answer: { name: "Clean" },
    },
    intro: () =>
      "Imagine a rushed note is added. Let's say someone wrote down only the traffic value and missed the others. The next day after that note, the air was clean.",
    countWord: "things",
    saysTitle: "The rushed note is your closest match. So air tomorrow will be Clean.",
    saysSub: "Wait. Today has lots of smoke and no wind. That usually means bad air.",
    question: "Why did it get it wrong?",
    options: [
      { id: "traffic", text: "Traffic does not change the air at all." },
      { id: "few", text: "The note had only one thing written down. The match was luck." },
      { id: "broken", text: "The guesser is broken." },
    ],
    correctId: "few",
    right: "One number is one example. Too few examples make a bad guess.",
    wrong: "Nice try. Look again: how many things did the rushed note write down?",
  },

  teach: {
    prompt: "So, what did you learn today? How does the air app guess? Let's recall it out loud in one line.",
    sub: "Say it out loud first. Then type it, or tap the mic and say it again.",
    hint: "The app finds past days like today and checks what happened next.",
    cardTitle: "My air quality guesser",
  },
};

export default airQuality;
