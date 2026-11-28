import type { Brick } from "./types";

const airQuality: Brick = {
  id: "air-quality",
  week: 1,
  shelf: "school",
  caseNo: "02",
  mapKind: "CASE FILE",
  mapTitle: "Will it be safe to play outside tomorrow?",
  toolWord: "guesser",

  caseFile: {
    sparkLine: "Case file 02. Let's investigate.",
    picture: "school",
    paragraphs: [
      "Meera's school has sports day tomorrow. She has practised her race for weeks.",
      "Last year, sports day was cancelled. The air was too smoky to run.",
      "Her dad checks an app. It says: 'Air tomorrow: Bad'.",
    ],
    question: "Tomorrow has not happened yet. So how can an app guess tomorrow's air?",
    guessTitle: "How did the app guess?",
    guesses: ["It can see the future", "It looks at past days like today"],
    guessReply: "Good guess. Let's build it and find out.",
  },

  prototype: {
    mode: "preset",
    items: [
      { id: "wind", name: "Wind", short: "W" },
      { id: "smoke", name: "Smoke", short: "S" },
      { id: "traffic", name: "Traffic", short: "T" },
    ],
    legend: "W Wind, S Smoke, T Traffic. 1 means very little, 5 means a lot.",
    meLabel: "Today",
    me: { wind: 1, smoke: 4, traffic: 4 },
    rows: [
      { id: "mon", label: "Mon", initial: "M", color: "#D9CEFA", values: { wind: 4, smoke: 1, traffic: 3 }, answer: { name: "Clean" } },
      { id: "tue", label: "Tue", initial: "T", color: "#BDEBDD", values: { wind: 1, smoke: 5, traffic: 4 }, answer: { name: "Bad" } },
      { id: "wed", label: "Wed", initial: "W", color: "#FFE3A3", values: { wind: 3, smoke: 3, traffic: 2 }, answer: { name: "Okay" } },
      { id: "thu", label: "Thu", initial: "T", color: "#FFD9CF", values: { wind: 2, smoke: 2, traffic: 5 }, answer: { name: "Okay" } },
    ],
    sparkIntro: "Here are notes from 4 past days. Today has no wind, lots of smoke and lots of traffic.",
    sparkFound: "You did what the air app does!",
    compareLine: "Which past day looks most like today? Compare each row with today. The smaller the difference, the closer the match.",
    showDiffCta: "Show the differences",
    pickPrompt: "Tap the day with the smallest difference.",
    saysLabel: "YOUR GUESSER SAYS: AIR TOMORROW WILL BE",
    saysTitle: (a) => a,
    saysWhy: (m, a) => `${m} is most like today. The day after ${m}, the air was ${a.toLowerCase()}.`,
    patternBold: "You found a pattern.",
    patternLine: "Days like today often lead to air like that. That's how air apps guess too.",
  },

  test: {
    sparkLine: "Let's try to break it. On purpose.",
    newcomer: {
      id: "rush",
      label: "Rushed note",
      initial: "R",
      color: "#FFE3A3",
      values: { wind: null, smoke: null, traffic: 4 },
      answer: { name: "Clean" },
    },
    intro: () => "A rushed note is added. Someone wrote down only the traffic: 4. Same as today. The next day, the air was clean.",
    saysTitle: "The rushed note is most like today. Air tomorrow: Clean.",
    saysSub: "Wait. Today has lots of smoke and no wind.",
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
    cardTitle: "My air guesser",
  },
};

export default airQuality;
